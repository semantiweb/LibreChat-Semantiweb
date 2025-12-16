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
  .replace(/\{\{OG_IMAGE\}\}/g, config.og_image);

// Write output
const outputPath = path.join(__dirname, '../client/index.html');
try {
  fs.writeFileSync(outputPath, output, 'utf8');
  console.log(`Generated index.html for client: ${config.slug || 'unknown'}`);
  console.log(`  Title: ${config.title}`);
  console.log(`  Description: ${config.description}`);
} catch (error) {
  console.error(`Error writing output to ${outputPath}:`, error.message);
  process.exit(1);
}
