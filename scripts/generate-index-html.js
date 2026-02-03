#!/usr/bin/env node
/**
 * Generate index.html from template with client-specific metadata
 *
 * Usage: node scripts/generate-index-html.js /path/to/config.json
 */

const fs = require('fs');
const path = require('path');

// Get config path from command line argument
const configPath = process.argv[2];

if (!configPath) {
  console.error('Usage: node generate-index-html.js <config-path>');
  process.exit(1);
}

// Read client config
let config;
try {
  const configContent = fs.readFileSync(configPath, 'utf8');
  config = JSON.parse(configContent);
} catch (error) {
  console.error(`Error reading config from ${configPath}:`, error.message);
  process.exit(1);
}

// Validate required fields
const requiredFields = ['title', 'description', 'og_image'];
for (const field of requiredFields) {
  if (!config[field]) {
    console.error(`Missing required field in config: ${field}`);
    process.exit(1);
  }
}

// Default colors (Haleon green as fallback)
const defaultColors = {
  accent_primary: '#73E746',
  accent_primary_light: '#e6f9e0',
  accent_primary_lighter: '#f0fdf4',
  accent_submit: '#047857',
  accent_submit_hover: '#065f46',
  accent_text: '#1a202c',
  accent_text_light: '#374151',
  accent_primary_alpha: 'rgba(115, 231, 70, 0.2)'
};

// Merge with config colors
const colors = { ...defaultColors, ...(config.colors || {}) };

// Generate CSS variables block
const cssVariables = `
  <style id="client-colors">
    :root {
      --accent-primary: ${colors.accent_primary};
      --accent-primary-light: ${colors.accent_primary_light};
      --accent-primary-lighter: ${colors.accent_primary_lighter};
      --accent-submit: ${colors.accent_submit};
      --accent-submit-hover: ${colors.accent_submit_hover};
      --accent-text: ${colors.accent_text};
      --accent-text-light: ${colors.accent_text_light};
      --accent-primary-alpha: ${colors.accent_primary_alpha};
    }
  </style>`;

// Load client translations if exists
let translationsScript = '';
const translationsPath = path.join(path.dirname(configPath), 'translations.json');
if (fs.existsSync(translationsPath)) {
  try {
    const translationsContent = fs.readFileSync(translationsPath, 'utf8');
    const translations = JSON.parse(translationsContent);
    translationsScript = `
  <script>
    window.__CLIENT_TRANSLATIONS__ = ${JSON.stringify(translations)};
  </script>`;
    console.log(`  Translations: loaded from ${translationsPath}`);
  } catch (error) {
    console.warn(`Warning: Could not load translations from ${translationsPath}:`, error.message);
  }
}

// Read template
const templatePath = path.join(__dirname, '../client/index.template.html');
let template;
try {
  template = fs.readFileSync(templatePath, 'utf8');
} catch (error) {
  console.error(`Error reading template from ${templatePath}:`, error.message);
  process.exit(1);
}

// Replace placeholders
const output = template
  .replace(/\{\{TITLE\}\}/g, config.title)
  .replace(/\{\{DESCRIPTION\}\}/g, config.description)
  .replace(/\{\{OG_IMAGE\}\}/g, config.og_image)
  .replace(/\{\{CLIENT_COLORS\}\}/g, cssVariables)
  .replace(/\{\{CLIENT_TRANSLATIONS\}\}/g, translationsScript);

// Write output
const outputPath = path.join(__dirname, '../client/index.html');
try {
  fs.writeFileSync(outputPath, output, 'utf8');
  console.log(`Generated index.html for client: ${config.slug || 'unknown'}`);
  console.log(`  Title: ${config.title}`);
  console.log(`  Description: ${config.description}`);
  console.log(`  Colors: accent=${colors.accent_primary}, submit=${colors.accent_submit}`);
} catch (error) {
  console.error(`Error writing output to ${outputPath}:`, error.message);
  process.exit(1);
}
