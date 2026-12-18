import { describe, expect, it } from '@jest/globals';

import { expandPermissionCells } from './expand-permission-cells.js';
import {
  ACTION_LIST_EXCLUDING_MANAGE,
  PERMISSION_ACTION,
  PERMISSION_RESOURCE,
  RESOURCE_LIST_EXCLUDING_ALL,
} from './permission.constant.js';

const { CREATE, READ, UPDATE, DELETE, MANAGE } = PERMISSION_ACTION;
const { ALL, TOPIC, USER } = PERMISSION_RESOURCE;

const GRANTABLE_CELL_TOTAL =
  RESOURCE_LIST_EXCLUDING_ALL.length * ACTION_LIST_EXCLUDING_MANAGE.length;

describe('expandPermissionCells', () => {
  it('expands MANAGE ALL into every grantable cell, and names neither', () => {
    const permissionList = expandPermissionCells([{ action: MANAGE, resource: ALL }]);

    expect(permissionList).toHaveLength(GRANTABLE_CELL_TOTAL);
    expect(permissionList.some((permission) => permission.includes(MANAGE))).toBe(false);
    expect(permissionList.some((permission) => permission.includes(ALL))).toBe(false);
    expect(permissionList).toContain(`${UPDATE}:${TOPIC}`);
  });

  it('lets MANAGE cover every action on one resource', () => {
    expect(expandPermissionCells([{ action: MANAGE, resource: TOPIC }])).toEqual([
      `${CREATE}:${TOPIC}`,
      `${READ}:${TOPIC}`,
      `${UPDATE}:${TOPIC}`,
      `${DELETE}:${TOPIC}`,
    ]);
  });

  it('lets ALL cover every resource for one action', () => {
    const permissionList = expandPermissionCells([{ action: READ, resource: ALL }]);

    expect(permissionList).toHaveLength(RESOURCE_LIST_EXCLUDING_ALL.length);
    expect(permissionList.every((permission) => permission.startsWith(`${READ}:`))).toBe(true);
  });

  it('returns the cells a narrow role holds, and only those', () => {
    expect(expandPermissionCells([{ action: READ, resource: TOPIC }])).toEqual([
      `${READ}:${TOPIC}`,
    ]);
  });

  it('leaves USER out for a role that holds no cell over it', () => {
    const cellList = RESOURCE_LIST_EXCLUDING_ALL.filter(
      (resource) => resource !== USER,
    ).flatMap((resource) =>
      ACTION_LIST_EXCLUDING_MANAGE.map((action) => ({ action, resource })),
    );

    const permissionList = expandPermissionCells(cellList);

    expect(permissionList).toHaveLength(
      GRANTABLE_CELL_TOTAL - ACTION_LIST_EXCLUDING_MANAGE.length,
    );
    expect(permissionList.some((permission) => permission.endsWith(`:${USER}`))).toBe(false);
  });

  it('answers an empty list for no cells', () => {
    expect(expandPermissionCells([])).toEqual([]);
  });
});
