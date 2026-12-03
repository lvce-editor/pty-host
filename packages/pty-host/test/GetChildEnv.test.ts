import { expect, test } from '@jest/globals'
import { getChildEnv } from '../src/parts/GetChildEnv/GetChildEnv.ts'

test('inherits the parent environment and applies overrides without mutation', () => {
  const parentEnv = { EXISTING: 'parent', OVERRIDDEN: 'parent' }
  const overrides = { CHILD: 'child', OVERRIDDEN: 'child' }
  const result = getChildEnv({ env: overrides, parentEnv, platform: 'linux' })

  expect(result).toEqual({
    CHILD: 'child',
    EXISTING: 'parent',
    OVERRIDDEN: 'child',
  })
  expect(parentEnv).toEqual({ EXISTING: 'parent', OVERRIDDEN: 'parent' })
  expect(overrides).toEqual({ CHILD: 'child', OVERRIDDEN: 'child' })
})

test('uses the parent environment when overrides are absent or empty', () => {
  const parentEnv = { EXISTING: 'parent', PATH: '/parent/bin' }

  expect(getChildEnv({ parentEnv, platform: 'linux' })).toEqual(parentEnv)
  expect(getChildEnv({ env: {}, parentEnv, platform: 'linux' })).toEqual(
    parentEnv,
  )
})

test('keeps environment keys case-sensitive outside Windows', () => {
  expect(
    getChildEnv({
      env: { path: '/child/bin' },
      parentEnv: { PATH: '/parent/bin' },
      platform: 'linux',
    }),
  ).toEqual({ PATH: '/parent/bin', path: '/child/bin' })
})

test('normalizes Windows PATH to one Path key with override precedence', () => {
  expect(
    getChildEnv({
      env: Object.fromEntries([
        ['PATH', 'C:\\child'],
        ['Path', 'D:\\last'],
      ]),
      parentEnv: Object.fromEntries([
        ['PATH', 'C:\\parent'],
        ['path', 'D:\\parent'],
        ['KEEP', 'parent'],
      ]),
      platform: 'win32',
    }),
  ).toEqual({ KEEP: 'parent', Path: 'C:\\child' })
})

test('uses the inherited Windows PATH when no override is supplied', () => {
  expect(
    getChildEnv({
      env: {},
      parentEnv: { KEEP: 'parent', PATH: 'C:\\parent' },
      platform: 'win32',
    }),
  ).toEqual({
    KEEP: 'parent',
    Path: 'C:\\parent',
  })
})

test('preserves an explicitly empty Windows PATH override', () => {
  expect(
    getChildEnv({
      env: { Path: '' },
      parentEnv: { PATH: 'C:\\parent' },
      platform: 'win32',
    }),
  ).toEqual({
    Path: '',
  })
})
