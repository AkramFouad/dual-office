import { relative, isAbsolute } from 'node:path';
import { route } from './route.mjs';
import { brief } from './brief.mjs';
import { finish, localReview, planPath } from './office.mjs';

async function input() {
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 1024*1024) throw Error('Input too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/,''));
}

async function run([action, arg]) {
  if (action === 'plan-path') return {plan:planPath(arg || process.cwd())};
  if (action === 'review') {
    const result = localReview(arg || process.cwd());
    process.exitCode = result.code;
    return result;
  }
  if (action === 'route') {
    const request = arg ? {task:arg} : await input();
    const decision = route({...request,cwd:request.cwd || process.cwd()});
    return {...decision, instructions:brief(decision)};
  }
  const data = await input();
  if (action === 'finish') return finish(arg,data);
  if (action === 'changed') {
    const args = data.tool_input ?? {};
    const paths = [args.file_path, args.path, args.TargetFile, args.AbsolutePath, args.filePath];
    if (data.tool_name === 'apply_patch' && typeof args.command === 'string') {
      for (const m of args.command.matchAll(/^\*\*\* (?:(?:Update|Add|Delete) File|Move to): (.+)$/gm)) paths.push(m[1]);
    }
    const changed = paths.filter(p => typeof p === 'string' && p.length)
      .map(p => data.cwd && isAbsolute(p) ? relative(data.cwd,p) : p);
    if (!changed.length) return {};
    const decision = route({changed});
    if (!['deep','dual-lite','dual-full'].includes(decision.mode)) return {};
    const additionalContext = 'Path risk floor only. Preserve prior restrictions and higher modes.\n' + brief(decision);
    if (arg === 'antigravity') return {additional_context:additionalContext};
    const hookEventName = arg === 'gemini-cli' ? 'AfterTool' : 'PostToolUse';
    return {hookSpecificOutput:{hookEventName,additionalContext}};
  }
  if (action !== 'prompt' || typeof data.prompt !== 'string') throw Error('Invalid request');
  const decision = route({task:data.prompt,cwd:data.cwd || process.cwd()});
  const additionalContext = brief(decision);
  if (arg === 'antigravity') return {additional_context:additionalContext};
  const hookEventName = arg === 'gemini-cli' ? 'BeforeAgent' : 'UserPromptSubmit';
  return {hookSpecificOutput:{hookEventName,additionalContext}};
}
try {
  console.log(JSON.stringify(await run(process.argv.slice(2))));
} catch {
  console.log(JSON.stringify({verdict:'HOLD',error:'Cannot process request'}));
  process.exitCode = 1;
}
