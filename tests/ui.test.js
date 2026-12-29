import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('React storefront renders premium hero, all six products and wholesale flow',async()=>{
  const server=await createServer({server:{middlewareMode:true},appType:'custom',logLevel:'silent'});
  try{
    const {default:App}=await server.ssrLoadModule('/src/App.jsx');
    const output=renderToStaticMarkup(React.createElement(App));
    assert.match(output,/Cleaner water/);assert.match(output,/Elevated living/);
    assert.match(output,/PureSpring RO Essential/);assert.match(output,/PureSpring Steel Dispenser/);
    assert.equal((output.match(/>Add to cart<\/button>/g)||[]).length,6);
    assert.match(output,/Request wholesale quote/);assert.match(output,/Demo store/);
  }finally{await server.close()}
});
