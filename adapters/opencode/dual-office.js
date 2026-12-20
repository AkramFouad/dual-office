// Local OpenCode V1 plugin. The host stops the tool when the callback throws.
import { randomUUID } from 'node:crypto';
import { blockedReason } from '../../.dual-office/templates/hooks/guard-command.mjs';

import { route } from '../../.dual-office/templates/gates/route.mjs';
import { brief } from '../../.dual-office/templates/gates/brief.mjs';

export const DualOffice = async ({directory}) => ({
  'chat.message': async (_input, output) => {
    const task = output.parts.filter(p => p.type === 'text' && !p.synthetic).map(p => p.text).join(' ');
    if (!task.trim()) return;
    const text = brief(route({task,cwd:directory}));
    const { sessionID, id:messageID } = output.message;
    const id = 'prt_' + randomUUID().replaceAll('-','');
    output.parts.push({id,sessionID,messageID,type:'text',synthetic:true,text});
  },
  'tool.execute.before': async (input, output) => {
    if (input.tool !== 'bash') return;
    const reason = blockedReason(output.args?.command);
    if (reason) throw new Error(reason);
  },
});
