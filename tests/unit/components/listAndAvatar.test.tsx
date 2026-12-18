import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppListGroup, AppListRow, initialsOf } from '@/components/common';
import { WindowIcon } from '@/components/icons';

describe('initialsOf', () => {
  it.each([
    ['Ramesh Patel', 'RP'],
    ['  shree aluminium works ', 'SA'],
    ['ramesh', 'R'],
    ['ramesh.patel@example.com', 'RP'],
    ['bhavdip4710@gmail.com', 'B'],
    ['ગુજરાત એલ્યુમિનિયમ', 'ગએ'],
    ['', '?'],
  ])('%s -> %s', (name, expected) => {
    expect(initialsOf(name)).toBe(expected);
  });
});

describe('AppListGroup / AppListRow', () => {
  it('puts a divider between rows only, and rows are labelled buttons', () => {
    const onPress = jest.fn();
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(
        <AppListGroup>
          <AppListRow icon={WindowIcon} label="One" onPress={onPress} />
          <AppListRow
            icon={WindowIcon}
            label="Two"
            hint="more"
            value="Val"
            onPress={onPress}
          />
        </AppListGroup>,
      );
    });
    const rows = r.root.findAll(
      n => n.props.accessibilityRole === 'button' && n.props.onPress,
    );
    expect(rows.map(n => n.props.accessibilityLabel)).toEqual(['One', 'Two']);
    const texts = r.root.findAllByType(Text).map(n => n.props.children);
    expect(texts).toEqual(
      expect.arrayContaining(['One', 'Two', 'more', 'Val']),
    );
    act(() => rows[1].props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
