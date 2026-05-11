const modules = import.meta.glob('../projects/*.jsx');

const styleModules = import.meta.glob('../projects/*.css', {
  query: '?inline',
  import: 'default',
});

function labelFromFilename(filename) {
  return filename
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(w => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

function slugFromFilename(filename) {
  return filename
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

export const projects = Object.entries(modules)
  .map(([path, loader]) => {
    const filename = path.split('/').pop().replace(/\.jsx$/, '');
    const slug = slugFromFilename(filename);
    const label = labelFromFilename(filename);
    const styleKey = `../projects/${filename}.css`;
    const styleLoader = styleModules[styleKey] ?? null;
    return { slug, label, loader, styleLoader };
  })
  .sort((a, b) => a.label.localeCompare(b.label));
