// node --test test/vite-config.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import viteConfig from '../nativescript.vite.mjs';

test('each call returns its own PostCSS config', () => {
	const first = viteConfig().css.postcss;
	const count = first.plugins.length;
	assert.equal(count, 4);
	first.plugins.push(() => {});
	assert.equal(viteConfig().css.postcss.plugins.length, count);
});
