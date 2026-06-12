/**
 * PolarDesign CLI — supplies design_generate / design_resolve from the shell.
 *
 * Used by KnowLever Stage 7 / wiki-engine/export-pdf.js as a deterministic
 * subprocess so the data layer never reads PolarDesign internal files.
 *
 * Usage:
 *   polardesign generate --brief brief.json [--output report.html]
 *   polardesign resolve --keywords "tech,minimal"
 *
 * brief.json shape (doc/report skill):
 *   {
 *     "skill":  "doc/report",
 *     "system": "polar-soft",
 *     "brief":  "<short description>",
 *     "inputs": {
 *       "title":            "...",
 *       "sections":         [{ "heading": "...", "content_md": "..." }],   // OR
 *       "manuscript_path":  "/abs/path/to/wiki.md",
 *       "meta":             { "eyebrow": "...", "subtitle": "...", "author": "...", "date": "..." },
 *       "lang":             "zh"
 *     }
 *   }
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { designGenerate } from './generate.js';
import { designResolve } from './resolve.js';

interface Args {
  command: string;
  brief?: string;
  output?: string;
  keywords?: string;
  json?: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { command: argv[0] || '' };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--brief') args.brief = argv[++i];
    else if (a === '--output' || a === '-o') args.output = argv[++i];
    else if (a === '--keywords') args.keywords = argv[++i];
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') {
      console.log(usage());
      process.exit(0);
    }
  }
  return args;
}

function usage(): string {
  return `polardesign — PolarDesign CLI

Commands:
  generate  --brief <brief.json> [--output <out.html>] [--json]
  resolve   --keywords "<word1,word2>" [--json]

Outputs:
  generate  → writes HTML to --output (or to brief's gallery/.output/) and prints
              { outputPath, previewUrl, rendered, critique } as JSON to stdout
  resolve   → prints JSON list of matched design systems
`;
}

async function cmdGenerate(args: Args): Promise<void> {
  if (!args.brief) {
    console.error('generate: missing --brief');
    process.exit(2);
  }
  const briefPath = resolve(args.brief);
  let brief: any;
  try {
    brief = JSON.parse(readFileSync(briefPath, 'utf-8'));
  } catch (e: any) {
    console.error(`generate: cannot read brief — ${e.message}`);
    process.exit(2);
  }

  const required = ['skill', 'system', 'brief'];
  for (const k of required) {
    if (typeof brief[k] !== 'string') {
      console.error(`generate: brief missing required field "${k}"`);
      process.exit(2);
    }
  }

  let result;
  try {
    result = designGenerate({
      skill: brief.skill,
      system: brief.system,
      brief: brief.brief,
      inputs: brief.inputs ?? {},
    });
  } catch (e: any) {
    console.error(`generate failed: ${e.message}`);
    process.exit(1);
  }

  // If user provided --output, copy/move HTML there too so KnowLever knows the path
  let finalOutputPath = result.outputPath;
  if (args.output && result.html) {
    finalOutputPath = resolve(args.output);
    writeFileSync(finalOutputPath, result.html, 'utf-8');
  }

  const summary = {
    outputPath: finalOutputPath,
    previewUrl: result.previewUrl,
    rendered: !!result.rendered,
    skill: brief.skill,
    system: brief.system,
    critique: result.critique
      ? {
          score: (result.critique as any).score,
          violations: ((result.critique as any).violations || []).slice(0, 8),
          passed: (result.critique as any).passed,
        }
      : null,
  };

  process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
}

async function cmdResolve(args: Args): Promise<void> {
  if (!args.keywords) {
    console.error('resolve: missing --keywords');
    process.exit(2);
  }
  const result = designResolve(args.keywords);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  switch (args.command) {
    case 'generate':
      await cmdGenerate(args);
      break;
    case 'resolve':
      await cmdResolve(args);
      break;
    default:
      console.error(usage());
      process.exit(2);
  }
}

main().catch((e) => {
  console.error(`polardesign: ${e?.stack || e}`);
  process.exit(1);
});
