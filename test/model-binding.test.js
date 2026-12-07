import test from 'node:test';
import assert from 'node:assert/strict';
import { getExampleModels } from '../src/services/example-model-binding.js';

test('binding selects configured Prisma model delegates', () => {
  const products = {}; const brands = {};
  const result = getExampleModels({ products, brands });
  assert.equal(result.model, products);
  assert.equal(result.relatedModel, brands);
});
