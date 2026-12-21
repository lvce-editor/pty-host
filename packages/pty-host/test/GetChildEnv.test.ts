import { expect, test } from '@jest/globals'
import { getChildEnv } from '../src/parts/GetChildEnv/GetChildEnv.ts'

const unixTerminalEnv = { COLORTERM: 'truecolor', TERM: 'xterm-256color' }
const windowsTerminalEnv = { COLORTERM: 'truecolor' }

test('inherits the parent environment and applies overrides without mutation', () => {
  const parentEnv = { EXISTING: 'parent', OVERRIDDEN: 'parent' }
  const overrides = { CHILD: 'child', OVERRIDDEN: 'child' }
  const result = getChildEnv({ env: overrides, parentEnv, platform: 'linux' })

  expect(result).toEqual({
    ...unixTerminalEnv,
    CHILD: 'child',
    EXISTING: 'parent',
    OVERRIDDEN: 'child',
  })
  expect(parentEnv).toEqual({ EXISTING: 'parent', OVERRIDDEN: 'parent' })
  expect(overrides).toEqual({ CHILD: 'child', OVERRIDDEN: 'child' })
})

test('uses the parent environment when overrides are absent or empty', () => {
  const parentEnv = { EXISTING: 'parent', PATH: '/parent/bin' }

  expect(getChildEnv({ parentEnv, platform: 'linux' })).toEqual({ ...parentEnv, ...unixTerminalEnv })
  expect(getChildEnv({ env: {}, parentEnv, platform: 'linux' })).toEqual({ ...parentEnv, ...unixTerminalEnv })
  expect(getChildEnv({ env: null, parentEnv, platform: 'linux' })).toEqual({ ...parentEnv, ...unixTerminalEnv })
})

test('advertises 256 and 24-bit color support instead of inherited terminal values', () => {
  const parentEnv = { COLORTERM: '', EXISTING: 'parent', TERM: 'dumb' }

  expect(getChildEnv({ parentEnv, platform: 'linux' })).toEqual({ COLORTERM: 'truecolor', EXISTING: 'parent', TERM: 'xterm-256color' })
  expect(getChildEnv({ parentEnv, platform: 'darwin' })).toEqual({ COLORTERM: 'truecolor', EXISTING: 'parent', TERM: 'xterm-256color' })
})

test('lets explicit overrides replace the terminal color variables', () => {
  expect(
    getChildEnv({
      env: { COLORTERM: '', TERM: 'xterm' },
      parentEnv: {},
      platform: 'linux',
    }),
  ).toEqual({ COLORTERM: '', TERM: 'xterm' })
})

test('does not set TERM on Windows', () => {
  expect(getChildEnv({ parentEnv: { PATH: 'C:\\parent' }, platform: 'win32' })).toEqual({ ...windowsTerminalEnv, Path: 'C:\\parent' })
})

test('keeps environment keys case-sensitive outside Windows', () => {
  expect(
    getChildEnv({
      env: { path: '/child/bin' },
      parentEnv: { PATH: '/parent/bin' },
      platform: 'linux',
    }),
  ).toEqual({ ...unixTerminalEnv, PATH: '/parent/bin', path: '/child/bin' })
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
  ).toEqual({ ...windowsTerminalEnv, KEEP: 'parent', Path: 'C:\\child' })
})

test('uses the inherited Windows PATH when no override is supplied', () => {
  expect(
    getChildEnv({
      env: {},
      parentEnv: { KEEP: 'parent', PATH: 'C:\\parent' },
      platform: 'win32',
    }),
  ).toEqual({
    ...windowsTerminalEnv,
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
    ...windowsTerminalEnv,
    Path: '',
  })
})
