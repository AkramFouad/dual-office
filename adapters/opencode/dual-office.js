// Local OpenCode V1 plugin. The host stops the tool when the callback throws.
import { blockedReason } from '../../.dual-office/templates/hooks/guard-command.mjs';

export const DualOffice = async () => ({
  'tool.execute.before': async (input, output) => {
    if (input.tool !== 'bash') return;
    const reason = blockedReason(output.args?.command);
    if (reason) throw new Error(reason);
  },
});
