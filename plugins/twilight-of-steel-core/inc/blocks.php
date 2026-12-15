<?php

// Custom blocks built from src/blocks/<name>/ (block.json plus TypeScript/TSX) into
// build/ by @wordpress/scripts: `pnpm build`, or `pnpm watch` to rebuild on
// save (`pnpm start` brings up the Docker dev server first, then watches).
// build/ isn't committed; the Docker image builds it, and locally it needs a
// build after pulling.

add_action('init', function () {
    $manifest = dirname(__DIR__) . '/build/blocks-manifest.php';
    if (!file_exists($manifest)) {
        return;
    }

    // One call registers every block in the manifest wp-scripts writes.
    wp_register_block_types_from_metadata_collection(dirname(__DIR__) . '/build/blocks', $manifest);
});

// A block's stylesheets are versioned by its block.json "version", or else
// WordPress's own version, so their URLs stay the same from one build to the
// next and browsers keep serving the old CSS (the scripts are versioned by
// their build hash and change). Version each block by its built files.
add_filter('block_type_metadata', function (array $metadata): array {
    if (!str_starts_with($metadata['name'] ?? '', 'twilight/') || empty($metadata['file'])) {
        return $metadata;
    }

    // Two globs, not GLOB_BRACE: Alpine's PHP (the wordpress:cli image) lacks it.
    $dir = dirname($metadata['file']);
    $files = [...(glob("{$dir}/*.css") ?: []), ...(glob("{$dir}/*.php") ?: [])];
    $metadata['version'] = substr(md5(implode('', array_map('md5_file', $files))), 0, 12);

    return $metadata;
});
