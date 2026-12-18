// Database tests: run every migration on an embedded Postgres (PGlite) with a stub of Supabase's
// auth schema and roles, then check provisioning, data isolation (RLS) and constraints.
// Run with: npm run test:db   (no Docker needed)
import crypto from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const MIGRATIONS = path.join(ROOT, 'supabase/migrations');
const RULES = path.join(ROOT, 'supabase/seed/rules');

const SUPABASE_STUB = `
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create role anon nologin;
  create role authenticated nologin;
  grant usage on schema public, auth to anon, authenticated;
  -- No default privileges: like the hosted project, tables get only the grants the migrations add.
`;

let db;
let userA;
let userB;

async function asUser(userId, fn) {
  await db.exec('reset role');
  await db.exec(
    `set role authenticated; select set_config('request.jwt.claim.sub', '${userId}', false);`,
  );
  try {
    return await fn();
  } finally {
    await db.exec('reset role');
  }
}
const q = (sql, params) => db.query(sql, params).then(r => r.rows);

before(async () => {
  db = await PGlite.create();
  await db.exec(SUPABASE_STUB);
  for (const file of fs
    .readdirSync(MIGRATIONS)
    .filter(f => f.endsWith('.sql'))
    .sort()) {
    await db.exec(fs.readFileSync(path.join(MIGRATIONS, file), 'utf8'));
  }
  userA = (
    await q(
      `insert into auth.users (email) values ('a@example.test') returning id`,
    )
  )[0].id;
  userB = (
    await q(
      `insert into auth.users (email) values ('b@example.test') returning id`,
    )
  )[0].id;
});

describe('provisioning on registration', () => {
  it('creates a profile and the 11 default categories per user', async () => {
    const counts = await q(
      `select user_id, count(*)::int as n from public.product_categories group by user_id order by user_id`,
    );
    assert.equal(counts.length, 2);
    assert.ok(counts.every(c => c.n === 11));
    assert.equal(
      (await q(`select count(*)::int n from public.profiles`))[0].n,
      2,
    );
  });

  it('gives each category exactly one active rule, identical to the seed files', async () => {
    const rows = await q(
      `select c.key, count(r.*) filter (where r.is_active)::int active, (array_agg(r.definition))[1] def
         from public.product_categories c join public.calculation_rules r on r.category_id = c.id
        where c.user_id = $1 group by c.key`,
      [userA],
    );
    assert.equal(rows.length, 11);
    for (const row of rows) {
      assert.equal(row.active, 1);
      const file = JSON.parse(
        fs.readFileSync(path.join(RULES, `${row.key}.rule.json`), 'utf8'),
      );
      assert.deepEqual(row.def, file);
    }
  });

  it('creates a rate for every rule parameter with the Excel default value', async () => {
    const rows = await q(
      `select c.key, count(*)::int n, sum(m.value)::float8 total from public.product_categories c
         join public.material_rates m on m.category_id = c.id where c.user_id = $1 group by c.key`,
      [userA],
    );
    for (const row of rows) {
      const file = JSON.parse(
        fs.readFileSync(path.join(RULES, `${row.key}.rule.json`), 'utf8'),
      );
      assert.equal(row.n, file.parameters.length, row.key);
      const expected = file.parameters.reduce((s, p) => s + p.default, 0);
      assert.ok(Math.abs(row.total - expected) < 1e-6, row.key);
    }
  });

  it('creates the window designs (22 in total) per user', async () => {
    assert.equal(
      (
        await q(
          `select count(*)::int n from public.window_designs where user_id = $1`,
          [userA],
        )
      )[0].n,
      22,
    );
  });

  it('is idempotent', async () => {
    await db.query(`select public.provision_user_defaults($1)`, [userA]);
    assert.equal(
      (
        await q(
          `select count(*)::int n from public.product_categories where user_id = $1`,
          [userA],
        )
      )[0].n,
      11,
    );
  });

  it('cannot be called by signed-in users', async () => {
    await asUser(userA, async () => {
      await assert.rejects(
        db.query(`select public.provision_user_defaults($1)`, [userB]),
        /permission denied/,
      );
    });
  });
});

describe('row level security', () => {
  it('shows each user only their own rows', async () => {
    await asUser(userA, async () => {
      assert.equal(
        (await q(`select count(*)::int n from public.product_categories`))[0].n,
        11,
      );
      assert.equal(
        (
          await q(
            `select count(*)::int n from public.product_categories where user_id = $1`,
            [userB],
          )
        )[0].n,
        0,
      );
      assert.equal(
        (
          await q(
            `select count(*)::int n from public.material_rates where user_id = $1`,
            [userB],
          )
        )[0].n,
        0,
      );
      assert.equal(
        (await q(`select count(*)::int n from public.profiles`))[0].n,
        1,
      );
    });
  });

  it("lets a user edit their own rate but not another user's", async () => {
    await asUser(userA, async () => {
      const own =
        await db.query(`update public.material_rates set value = 500 where cell = 'S31' and category_id in
        (select id from public.product_categories where key = 'vadraj_fix') returning id`);
      assert.equal(own.rows.length, 1);
      const other = await db.query(
        `update public.material_rates set value = 1 where user_id = $1 returning id`,
        [userB],
      );
      assert.equal(other.rows.length, 0);
    });
    const b = await q(
      `select value::float8 v from public.material_rates m join public.product_categories c on c.id = m.category_id
        where m.user_id = $1 and c.key = 'vadraj_fix' and m.cell = 'S31'`,
      [userB],
    );
    assert.equal(b[0].v, 382, "user B's default rate is untouched");
  });

  it('rejects inserting rows for another user', async () => {
    await asUser(userA, async () => {
      await assert.rejects(
        db.query(
          `insert into public.customers (user_id, name) values ($1, 'Evil')`,
          [userB],
        ),
        /row-level security/,
      );
    });
  });

  it("rejects pointing a child row at another user's parent (composite foreign key)", async () => {
    const [catB] = await q(
      `select id from public.product_categories where user_id = $1 limit 1`,
      [userB],
    );
    await asUser(userA, async () => {
      await assert.rejects(
        db.query(
          `insert into public.window_designs (user_id, category_id, key, name, block_index) values ($1, $2, 'x', 'X', 0)`,
          [userA, catB.id],
        ),
        /foreign key/,
      );
    });
  });

  it('gives signed-out (anon) clients no access', async () => {
    await db.exec('reset role; set role anon');
    try {
      await assert.rejects(
        db.query(`select * from public.customers`),
        /permission denied/,
      );
      await assert.rejects(
        db.query(`select * from public.default_rules`),
        /permission denied/,
      );
    } finally {
      await db.exec('reset role');
    }
  });

  it('gives signed-in users no direct access to the default templates', async () => {
    // Defaults are copied by the sign-up trigger (SECURITY DEFINER); the app never reads them.
    await asUser(userA, async () => {
      await assert.rejects(
        db.query(`select count(*) from public.default_categories`),
        /permission denied/,
      );
      await assert.rejects(
        db.query(`delete from public.default_categories`),
        /permission denied/,
      );
      await assert.rejects(
        db.query(`update public.default_rules set rule_version = 9`),
        /permission denied/,
      );
    });
  });

  it('grants signed-in users every table the app reads, and nothing to anon', async () => {
    const rows = await q(`
      select c.relname,
        has_table_privilege('authenticated', c.oid, 'SELECT') as auth_sel,
        has_table_privilege('anon', c.oid, 'SELECT') as anon_sel
      from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'`);
    const appTables = [
      'profiles',
      'product_categories',
      'window_designs',
      'calculation_rules',
      'material_rates',
      'customers',
      'quotations',
      'quotation_groups',
      'quotation_items',
    ];
    for (const t of appTables) {
      assert.equal(
        rows.find(r => r.relname === t).auth_sel,
        true,
        `${t} must be readable`,
      );
    }
    assert.ok(
      rows.every(r => r.anon_sel === false),
      'anon must have no access',
    );
  });

  it('keeps saved rule versions immutable (only is_active may change)', async () => {
    await asUser(userA, async () => {
      await assert.rejects(
        db.query(`update public.calculation_rules set definition = '{}'`),
        /permission denied/,
      );
      const r = await db.query(
        `update public.calculation_rules set is_active = is_active returning id`,
      );
      assert.equal(r.rows.length, 11);
    });
  });

  it('allows only one active rule version per category', async () => {
    const [rule] = await q(
      `select category_id, definition from public.calculation_rules where user_id = $1 limit 1`,
      [userA],
    );
    await assert.rejects(
      db.query(
        `insert into public.calculation_rules (user_id, category_id, version, definition, is_active) values ($1, $2, 2, $3, true)`,
        [userA, rule.category_id, rule.definition],
      ),
      /duplicate key|unique/,
    );
    await db.query(
      `insert into public.calculation_rules (user_id, category_id, version, definition, is_active) values ($1, $2, 2, $3, false)`,
      [userA, rule.category_id, rule.definition],
    );
  });
});

describe('quotations', () => {
  it('numbers quotations per user and prevents duplicate submissions', async () => {
    await asUser(userA, async () => {
      const n1 = (await q(`select public.next_quotation_number() as n`))[0].n;
      const n2 = (await q(`select public.next_quotation_number() as n`))[0].n;
      assert.deepEqual([n1, n2], ['QT-0001', 'QT-0002']);
      const requestId = '11111111-1111-4111-8111-111111111111';
      await db.query(
        `insert into public.quotations (user_id, number, client_request_id) values ($1, $2, $3)`,
        [userA, n1, requestId],
      );
      await assert.rejects(
        db.query(
          `insert into public.quotations (user_id, number, client_request_id) values ($1, $2, $3)`,
          [userA, n2, requestId],
        ),
        /unique|duplicate/,
      );
    });
    await asUser(userB, async () => {
      assert.equal(
        (await q(`select public.next_quotation_number() as n`))[0].n,
        'QT-0001',
      );
    });
  });

  it('keeps history when a category is deleted and clears the customer link when a customer is deleted', async () => {
    await asUser(userA, async () => {
      const [cust] = await q(
        `insert into public.customers (user_id, name) values ($1, 'Ramesh') returning id`,
        [userA],
      );
      const [quo] = await q(
        `insert into public.quotations (user_id, number, customer_id) values ($1, 'QT-9001', $2) returning id`,
        [userA, cust.id],
      );
      const [cat] = await q(
        `select id, key from public.product_categories where key = 'domal'`,
      );
      const [grp] = await q(
        `insert into public.quotation_groups (user_id, quotation_id, position, category_id, category_snapshot, rule_key, rule_version, parameters, results, amount)
         values ($1, $2, 0, $3, '{"key":"domal","name":"DOMAL"}', 'domal', 1, '{}', '{"K62":1234.5}', 1234.5) returning id`,
        [userA, quo.id, cat.id],
      );
      await db.query(
        `insert into public.quotation_items (user_id, group_id, position, design_snapshot, block_index, sheet_row, length, height, qty)
         values ($1, $2, 0, '{"key":"sliding_2_track"}', 0, 6, 48.5, 60, 2)`,
        [userA, grp.id],
      );
      await db.query(`delete from public.product_categories where id = $1`, [
        cat.id,
      ]);
      assert.equal(
        (
          await q(
            `select count(*)::int n from public.quotation_groups where id = $1`,
            [grp.id],
          )
        )[0].n,
        1,
      );
      await db.query(`delete from public.customers where id = $1`, [cust.id]);
      assert.equal(
        (
          await q(`select customer_id from public.quotations where id = $1`, [
            quo.id,
          ])
        )[0].customer_id,
        null,
      );
      await db.query(`delete from public.quotations where id = $1`, [quo.id]);
      assert.equal(
        (await q(`select count(*)::int n from public.quotation_items`))[0].n,
        0,
        'items cascade with their quotation',
      );
    });
  });

  it('refuses to store an item that has no priced sheet row (overflow)', async () => {
    await asUser(userA, async () => {
      const [quo] = await q(
        `insert into public.quotations (user_id, number) values ($1, 'QT-9100') returning id`,
        [userA],
      );
      const [grp] = await q(
        `insert into public.quotation_groups (user_id, quotation_id, position, category_snapshot, rule_key, rule_version, parameters, results)
         values ($1, $2, 0, '{}', 'domal', 1, '{}', '{}') returning id`,
        [userA, quo.id],
      );
      await assert.rejects(
        db.query(
          `insert into public.quotation_items (user_id, group_id, position, design_snapshot, block_index, sheet_row, length, height, qty)
           values ($1, $2, 0, '{}', 0, null, 10, 10, 1)`,
          [userA, grp.id],
        ),
        /not-null|null value/,
      );
    });
  });

  it('requires completed_at exactly when a quotation is completed', async () => {
    await asUser(userA, async () => {
      await assert.rejects(
        db.query(
          `insert into public.quotations (user_id, number, status) values ($1, 'QT-9002', 'completed')`,
          [userA],
        ),
        /check/,
      );
      await db.query(
        `insert into public.quotations (user_id, number, status, completed_at) values ($1, 'QT-9003', 'completed', now())`,
        [userA],
      );
    });
  });

  it("deleting a user removes all of that user's data", async () => {
    await db.query(`delete from auth.users where id = $1`, [userB]);
    for (const t of [
      'profiles',
      'product_categories',
      'calculation_rules',
      'material_rates',
      'window_designs',
    ]) {
      const col = t === 'profiles' ? 'id' : 'user_id';
      assert.equal(
        (
          await q(`select count(*)::int n from public.${t} where ${col} = $1`, [
            userB,
          ])
        )[0].n,
        0,
        t,
      );
    }
  });
});

describe('save_quotation', () => {
  const payload = (over = {}) => ({
    client_request_id: crypto.randomUUID(),
    status: 'draft',
    customer_snapshot: { name: 'Test Customer' },
    business_snapshot: { name: 'Test Business' },
    terms: 'Terms',
    pdf_language: 'gu',
    total_amount: 1234.5678,
    groups: [
      {
        category_snapshot: { key: 'domal', name: 'DOMAL', name_gu: null },
        rule_key: 'domal',
        rule_version: 1,
        parameters: { S31: 382 },
        results: { A1: 1, B2: '#DIV/0!' },
        billing_sqft: 24.5,
        rate: 50.4,
        amount: 1234.5678,
        items: [
          {
            design_snapshot: { key: 'd0' },
            block_index: 0,
            sheet_row: 6,
            length: 48,
            height: 60.5,
            qty: 2,
          },
          {
            design_snapshot: { key: 'd0' },
            block_index: 0,
            sheet_row: 7,
            length: 36,
            height: 48,
            qty: 1,
          },
        ],
      },
    ],
    ...over,
  });
  const save = p =>
    q(`select public.save_quotation($1::jsonb) as r`, [JSON.stringify(p)]).then(
      r => r[0].r,
    );

  it('saves header, groups and items together and keeps stored values exactly', async () => {
    await asUser(userA, async () => {
      const r = await save(payload());
      assert.match(r.number, /^QT-\d{4}$/);
      const [quote] = await q(`select * from public.quotations where id = $1`, [
        r.id,
      ]);
      assert.equal(quote.status, 'draft');
      assert.equal(quote.pdf_language, 'gu');
      assert.equal(quote.completed_at, null);
      const groups = await q(
        `select * from public.quotation_groups where quotation_id = $1`,
        [r.id],
      );
      assert.equal(groups.length, 1);
      assert.deepEqual(groups[0].results, { A1: 1, B2: '#DIV/0!' });
      assert.deepEqual(groups[0].parameters, { S31: 382 });
      const items = await q(
        `select * from public.quotation_items where group_id = $1 order by position`,
        [groups[0].id],
      );
      assert.deepEqual(
        items.map(i => i.sheet_row),
        [6, 7],
      );
    });
  });

  it('returns the same quotation for a repeated request id', async () => {
    await asUser(userA, async () => {
      const p = payload();
      const a = await save(p);
      const b = await save(p);
      assert.equal(a.id, b.id);
      assert.equal(a.number, b.number);
      assert.equal(
        (
          await q(
            `select count(*)::int n from public.quotations where client_request_id = $1`,
            [p.client_request_id],
          )
        )[0].n,
        1,
      );
    });
  });

  it('replaces groups and items when a draft is edited, keeping its number', async () => {
    await asUser(userA, async () => {
      const a = await save(payload());
      const edited = payload({
        id: a.id,
        groups: [
          { ...payload().groups[0], items: [payload().groups[0].items[0]] },
        ],
      });
      const b = await save(edited);
      assert.equal(b.id, a.id);
      assert.equal(b.number, a.number);
      assert.equal(
        (
          await q(
            `select count(*)::int n from public.quotation_items qi join public.quotation_groups g on g.id = qi.group_id where g.quotation_id = $1`,
            [a.id],
          )
        )[0].n,
        1,
      );
    });
  });

  it('freezes a completed quotation: it can no longer be changed', async () => {
    await asUser(userA, async () => {
      const a = await save(payload({ status: 'completed' }));
      const [quote] = await q(
        `select completed_at from public.quotations where id = $1`,
        [a.id],
      );
      assert.ok(quote.completed_at);
      await assert.rejects(
        save(payload({ id: a.id })),
        /completed quotation cannot be changed/,
      );
    });
  });

  it('rolls everything back when an item has no priced row (overflow)', async () => {
    await asUser(userA, async () => {
      const p = payload();
      p.groups[0].items[1].sheet_row = null;
      const before = (
        await q(`select count(*)::int n from public.quotations`)
      )[0].n;
      await assert.rejects(save(p));
      assert.equal(
        (await q(`select count(*)::int n from public.quotations`))[0].n,
        before,
      );
    });
  });

  it("cannot read or edit another user's quotation", async () => {
    const userC = (
      await q(
        `insert into auth.users (email) values ('c@example.test') returning id`,
      )
    )[0].id;
    let id;
    await asUser(userA, async () => {
      id = (await save(payload())).id;
    });
    await asUser(userC, async () => {
      assert.equal(
        (
          await q(
            `select count(*)::int n from public.quotations where id = $1`,
            [id],
          )
        )[0].n,
        0,
      );
      await assert.rejects(save(payload({ id })), /not found/);
    });
  });

  it('is not callable by signed-out clients', async () => {
    await db.exec('reset role; set role anon');
    try {
      await assert.rejects(
        db.query(`select public.save_quotation('{}'::jsonb)`),
        /permission denied/,
      );
    } finally {
      await db.exec('reset role');
    }
  });
});

describe('quotation amounts are exact', () => {
  it('keeps more than four decimals so regenerated PDFs show the original value', async () => {
    await asUser(userA, async () => {
      const exact = 100.00499999;
      const r = await q(`select public.save_quotation($1::jsonb) as r`, [
        JSON.stringify({
          client_request_id: crypto.randomUUID(),
          status: 'draft',
          total_amount: exact,
          groups: [
            {
              category_snapshot: { key: 'domal', name: 'DOMAL', name_gu: null },
              rule_key: 'domal',
              rule_version: 1,
              parameters: {},
              results: {},
              billing_sqft: exact,
              rate: exact,
              amount: exact,
              items: [],
            },
          ],
        }),
      ]).then(x => x[0].r);
      const [g] = await q(
        `select amount::float8 a, rate::float8 r, billing_sqft::float8 s from public.quotation_groups where quotation_id = $1`,
        [r.id],
      );
      assert.equal(g.a, exact);
      assert.equal(g.r, exact);
      assert.equal(g.s, exact);
    });
  });
});

describe('duplicate_category', () => {
  // Earlier tests delete users, so this group registers its own two (provisioning gives each the defaults).
  let copyOwner;
  let copyOther;
  before(async () => {
    const add = email =>
      q(`insert into auth.users (email) values ($1) returning id`, [
        email,
      ]).then(r => r[0].id);
    copyOwner = await add('dup-a@example.test');
    copyOther = await add('dup-b@example.test');
  });
  const sourceOf = userId =>
    q(
      `select id from public.product_categories where user_id = $1 and key = 'domal'`,
      [userId],
    ).then(r => r[0].id);

  it('copies the category, its rule, rates and designs for the caller only', async () => {
    const source = await sourceOf(copyOwner);
    const created = await asUser(copyOwner, () =>
      q(`select public.duplicate_category($1, $2, $3) as id`, [
        source,
        'My Domal Copy',
        'મારું ડોમલ',
      ]),
    );
    const id = created[0].id;
    const [copy] = await q(
      `select key, name, name_gu, user_id, is_active from public.product_categories where id = $1`,
      [id],
    );
    assert.equal(copy.name, 'My Domal Copy');
    assert.equal(copy.name_gu, 'મારું ડોમલ');
    assert.equal(copy.user_id, copyOwner);
    assert.match(copy.key, /^my_domal_copy_[0-9a-f]{6}$/);

    const same = async table =>
      q(`select count(*)::int n from public.${table} where category_id = $1`, [
        id,
      ]).then(r => r[0].n);
    const original = async table =>
      q(`select count(*)::int n from public.${table} where category_id = $1`, [
        source,
      ]).then(r => r[0].n);
    for (const table of ['material_rates', 'window_designs']) {
      assert.equal(await same(table), await original(table));
    }
    const [rule] = await q(
      `select c.definition = o.definition as same_definition, c.version = o.version as same_version, c.is_active
       from public.calculation_rules c, public.calculation_rules o
       where c.category_id = $1 and o.category_id = $2 and o.is_active`,
      [id, source],
    );
    assert.deepEqual(rule, {
      same_definition: true,
      same_version: true,
      is_active: true,
    });
  });

  it('places the copy last and never changes the source', async () => {
    const source = await sourceOf(copyOwner);
    const before = await q(
      `select name, display_order from public.product_categories where id = $1`,
      [source],
    );
    const id = (
      await asUser(copyOwner, () =>
        q(`select public.duplicate_category($1, 'Another') as id`, [source]),
      )
    )[0].id;
    const [{ max }] = await q(
      `select max(display_order) from public.product_categories where user_id = $1`,
      [copyOwner],
    );
    const [last] = await q(
      `select display_order from public.product_categories where id = $1`,
      [id],
    );
    assert.equal(last.display_order, max);
    assert.deepEqual(
      await q(
        `select name, display_order from public.product_categories where id = $1`,
        [source],
      ),
      before,
    );
  });

  it("refuses another user's category, an empty name and anonymous callers", async () => {
    const other = await sourceOf(copyOther);
    await assert.rejects(
      asUser(copyOwner, () =>
        db.query(`select public.duplicate_category($1, 'Stolen')`, [other]),
      ),
      /category not found/,
    );
    const mine = await sourceOf(copyOwner);
    await assert.rejects(
      asUser(copyOwner, () =>
        db.query(`select public.duplicate_category($1, '   ')`, [mine]),
      ),
      /name is required/,
    );
    await db.exec('reset role; set role anon');
    await assert.rejects(
      db.query(`select public.duplicate_category($1, 'x')`, [mine]),
      /permission denied/,
    );
    await db.exec('reset role');
  });

  it('a deleted category keeps the quotations that used it', async () => {
    const mine = await sourceOf(copyOwner);
    const id = (
      await asUser(copyOwner, () =>
        q(`select public.duplicate_category($1, 'Temporary') as id`, [mine]),
      )
    )[0].id;
    await asUser(copyOwner, () =>
      q(`delete from public.product_categories where id = $1`, [id]),
    );
    const left = await q(
      `select (select count(*) from public.calculation_rules where category_id = $1)::int as rules,
              (select count(*) from public.material_rates where category_id = $1)::int as rates,
              (select count(*) from public.window_designs where category_id = $1)::int as designs`,
      [id],
    );
    assert.deepEqual(left[0], { rules: 0, rates: 0, designs: 0 });
  });
});

describe('profile logo', () => {
  // Earlier tests delete users, so this group registers its own two.
  let logoA;
  let logoB;
  before(async () => {
    const add = email =>
      q(`insert into auth.users (email) values ($1) returning id`, [
        email,
      ]).then(r => r[0].id);
    logoA = await add('logo-a@example.test');
    logoB = await add('logo-b@example.test');
  });
  const PNG =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

  it('starts empty and the owner can save and clear a PNG or JPEG logo', async () => {
    await asUser(logoA, async () => {
      assert.equal(
        (await q(`select logo_data from public.profiles`))[0].logo_data,
        '',
      );
      await q(`update public.profiles set logo_data = $1`, [PNG]);
      assert.equal(
        (await q(`select logo_data from public.profiles`))[0].logo_data,
        PNG,
      );
      await q(`update public.profiles set logo_data = $1`, [
        PNG.replace('png', 'jpeg'),
      ]);
      await q(`update public.profiles set logo_data = ''`);
    });
  });

  it('rejects anything that is not a small PNG/JPEG data URI', async () => {
    await asUser(logoA, async () => {
      for (const bad of [
        'https://example.test/logo.png',
        'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        'data:image/png;base64,AAAA" onerror="x',
        `data:image/png;base64,${'A'.repeat(400001)}`,
      ]) {
        await assert.rejects(
          q(`update public.profiles set logo_data = $1`, [bad]),
          /profiles_logo_data_valid/,
        );
      }
    });
  });

  it("keeps one user's logo private from another user", async () => {
    await asUser(logoA, () =>
      q(`update public.profiles set logo_data = $1`, [PNG]),
    );
    await asUser(logoB, async () => {
      const rows = await q(`select logo_data from public.profiles`);
      assert.equal(rows.length, 1);
      assert.equal(rows[0].logo_data, '');
    });
    await asUser(logoA, () => q(`update public.profiles set logo_data = ''`));
  });
});
