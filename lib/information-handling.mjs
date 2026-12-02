// Display state only; not an authorization or access-control mechanism.
export function informationHandling(env=process.env, corpus='') {
  const mode=env.PORTFOLIO_HANDLING_MODE;
  if(mode==='development' && corpus==='Sample') return 'development';
  if(mode==='cui' && corpus && corpus!=='Sample' && env.PORTFOLIO_CUI_RELEASE_APPROVED==='true') return 'cui';
  return 'unverified';
}
