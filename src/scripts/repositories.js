import { DockerRegistryUIError } from './error.js';
const ERROR_CODE = 'CATALOG_BRANCHING_CONFIGURATION';

const cleanInt = (n) => (n === '' ? 1 : parseInt(n));

export const getBranching = (min = 1, max = 1) => {
  min = cleanInt(min);
  max = cleanInt(max);
  if (isNaN(min) || isNaN(max)) {
    throw new DockerRegistryUIError(`min and max must be integers: (min: ${min} and max: ${max}))`, ERROR_CODE);
  } else if (min > max) {
    throw new DockerRegistryUIError(`min must be inferior to max (min: ${min} <= max: ${max})`, ERROR_CODE);
  } else if (max < 0 || min < 0) {
    throw new DockerRegistryUIError(
      `min and max must be greater than equals to 0 (min: ${min} >= 0 and max: ${max} >= 0)`,
      ERROR_CODE
    );
  }
  if (max == 1) {
    min = 1;
  }
  return (repositories) => {
    const entries = [];
    const folders = new Map();

    for (const image of [...repositories].sort()) {
      const parts = image.split('/');
      const depth = Math.min(max, parts.length - 1);
      let children = entries;
      if (min > 0) {
        for (let level = min; level <= depth; level++) {
          const repo = parts.slice(0, level).join('/') + '/';
          let folder = folders.get(repo);
          if (!folder) {
            folder = { repo, images: [] };
            folders.set(repo, folder);
            children.push(folder);
          }
          children = folder.images;
        }
      }
      children.push(image);
    }

    return entries;
  };
};

export const countImages = (entries, matches) =>
  entries.reduce((count, entry) => {
    if (typeof entry === 'string') {
      return count + (matches(entry) ? 1 : 0);
    }
    return count + countImages(entry.images, matches);
  }, 0);
