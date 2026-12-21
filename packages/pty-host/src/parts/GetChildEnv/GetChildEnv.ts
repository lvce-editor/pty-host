interface ChildEnvOptions {
  // env comes from RPC input and may be null
  readonly env?: Readonly<Record<string, string | undefined>> | null
  readonly parentEnv?: Readonly<NodeJS.ProcessEnv>
  readonly platform?: NodeJS.Platform
}

// The terminal renders 256 colors and 24-bit colors. Without these variables,
// programs such as the Claude CLI fall back to the 16 basic ANSI colors.
// These replace inherited values (the backend may have been started without a
// terminal); explicit overrides from the caller still win.
const getTerminalEnv = (platform: NodeJS.Platform): Record<string, string> => {
  if (platform === 'win32') {
    return { COLORTERM: 'truecolor' }
  }
  return { COLORTERM: 'truecolor', TERM: 'xterm-256color' }
}

export const getChildEnv = ({ env = {}, parentEnv = process.env, platform = process.platform }: ChildEnvOptions = {}): NodeJS.ProcessEnv => {
  const childEnv = { ...parentEnv, ...getTerminalEnv(platform), ...env }
  if (platform === 'win32') {
    const pathOverride = Object.entries(env || {}).find(([key]) => key.toLowerCase() === 'path')
    const searchPath = pathOverride ? String(pathOverride[1]) : parentEnv.PATH || ''
    for (const key of Object.keys(childEnv)) {
      if (key.toLowerCase() === 'path') delete childEnv[key]
    }
    childEnv.Path = searchPath
  }
  return childEnv
}
