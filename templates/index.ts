// Template registry
import { ModernTemplate, modernTemplateConfig } from './modern';
import { ClassicTemplate, classicTemplateConfig } from './classic';
import { ElegantTemplate, elegantTemplateConfig } from './elegant';
import { TemplateConfig } from '../lib/template-types';

export const templateRegistry = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
  elegant: ElegantTemplate
};

export const templateConfigs: Record<string, TemplateConfig> = {
  modern: modernTemplateConfig,
  classic: classicTemplateConfig,
  elegant: elegantTemplateConfig
};

export const availableTemplates = Object.values(templateConfigs);

export function getTemplate(templateName: string) {
  return templateRegistry[templateName as keyof typeof templateRegistry];
}

export function getTemplateConfig(templateName: string) {
  return templateConfigs[templateName];
}

// Export individual templates
export { ModernTemplate, ClassicTemplate, ElegantTemplate };
export { modernTemplateConfig, classicTemplateConfig, elegantTemplateConfig };