import {test} from 'node:test';
import assert from 'node:assert/strict';
import {informationHandling} from '../lib/information-handling.mjs';
test('VC-01 is deployment controlled and defaults to unverified',()=>{
 assert.equal(informationHandling({},'Sample'),'unverified');
 assert.equal(informationHandling({PORTFOLIO_HANDLING_MODE:'development'},'Sample'),'development');
 assert.equal(informationHandling({PORTFOLIO_HANDLING_MODE:'development'},'Other'),'unverified');
 assert.equal(informationHandling({PORTFOLIO_HANDLING_MODE:'cui'},'Other'),'unverified');
 assert.equal(informationHandling({PORTFOLIO_HANDLING_MODE:'cui',PORTFOLIO_CUI_RELEASE_APPROVED:'true'},'Sample'),'unverified');
 assert.equal(informationHandling({PORTFOLIO_HANDLING_MODE:'cui',PORTFOLIO_CUI_RELEASE_APPROVED:'true'},'Other'),'cui');
 assert.equal(informationHandling({PORTFOLIO_HANDLING_MODE:'cui',PORTFOLIO_CUI_RELEASE_APPROVED:'true'},''),'unverified');
});
