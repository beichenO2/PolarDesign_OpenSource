/**
 * PolarDesign Tool Registry
 *
 * npm 包入口。导出设计系统解析和质检函数，
 * 供其他项目程序化调用（如 AutoOffice 报告流水线）。
 */

export { designResolve, toolDefinition as resolveToolDef } from './resolve.js';
export { designCritique, toolDefinition as critiqueToolDef } from './critique.js';
export { designGenerate, postProcess, toolDefinition as generateToolDef } from './generate.js';
export {
  startPreviewServer,
  addPreview,
  writePreviewArtifact,
  toolDefinition as previewToolDef,
} from './preview.js';
export { createPreviewServer } from './preview-server.js';
