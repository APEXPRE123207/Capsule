



import { describe, expect, it } from 'vitest';
import { AgentIcon } from '../agent-icon';

describe('AgentIcon', () => {
  it('should contain expected keys', () => {
    expect(AgentIcon).toHaveProperty('CLAUDE');
    expect(AgentIcon).toHaveProperty('CLAUDE_KB');
    expect(AgentIcon).toHaveProperty('CODEX');
  });

  it('all values should be strings starting with ../svg/agent/ and ending with .svg', () => {
    Object.entries(AgentIcon).forEach(([, value]) => {
      expect(typeof value).toBe('string');
      expect(value).toMatch(/^\.\.\/svg\/agent\/.+\.svg$/);
    });
  });

  it('should contain exactly 3 keys', () => {
    expect(Object.keys(AgentIcon)).toHaveLength(3);
  });
});
