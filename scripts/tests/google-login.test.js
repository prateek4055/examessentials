import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

function load(path, mocks, globals = {}) {
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }
  }).outputText;
  const result = {};
  new Function('exports', 'require', ...Object.keys(globals), code)(
    result, key => mocks[key] ?? {}, ...Object.values(globals));
  return result;
}

test('Google uses the shared provider and retains checkout without forwarding fragments', async () => {
  let request;
  const supabase = { auth: { signInWithOAuth: async opts => { request = opts; return {}; } } };
  const location = {origin:'https://examessentials.in', pathname:'/auth', search:'?redirect=/medposterhub/checkout', hash:'#private'};
  const auth = load('src/lib/googleSignIn.ts', {'@/integrations/supabase/client':{supabase}}, {window:{location}});
  await auth.signInWithGoogle();
  assert.equal(request.provider, 'google');
  assert.equal(request.options.redirectTo, 'https://examessentials.in/auth?redirect=/medposterhub/checkout');
});

test('a shared login does not inherit another account’s MedAnat subscription', async () => {
  let change;
  const pending = [];
  const supabase = {
    auth: {onAuthStateChange: cb => { change = cb; }},
    from: table => ({
      select() { return this; },
      eq(_, id) {
        if (table === 'medanat_progress') return {data:[]};
        return {maybeSingle: async () => ({data:{id, plan:id === 'a' ? 'lifetime':'free', badges:[],xp:0}})};
      }
    })
  };
  const auth = load('src/apps/medanat/medanatAuth.ts', {
    react:{useEffect: f=>f(),useState:()=>[0,()=>{}]},
    '@/integrations/supabase/client':{supabase},
    './medanatCurriculum':{loadProgress:()=>({}),loadXP:()=>0,loadBadges:()=>[],saveBadges(){},setLocalXP(){},getVerifiedXpCeiling:()=>0},
    './medanatBadges':{normalizeEarnedBadgeIds:()=>[]}
  }, {setTimeout:f=>pending.push(f)});
  auth.useMedAnatAuth();
  change('INITIAL_SESSION',{user:{id:'a'}});
  await pending.shift()();
  assert.equal(auth.useMedAnatAuth().isPro,true);
  change('SIGNED_IN',{user:{id:'b'}});
  assert.equal(auth.useMedAnatAuth().isPro,false);
  await pending.shift()();
  assert.equal(auth.useMedAnatAuth().isPro,false);
  assert.equal(auth.isPlanActive({plan:'semester',plan_expires_at:'2000-01-01'}),false);
  assert.equal(auth.isPlanActive({plan:'semester',plan_expires_at:'2999-01-01'}),true);
  change('SIGNED_OUT',null);
  assert.equal(auth.useMedAnatAuth().isSignedIn,false);
});

test('a restored cart uses the catalog price and drops invalid variants', () => {
  const poster = {id:'1',sizes:['A3','A2'],price:{small:799}};
  const item = {id:'1',selectedMaterial:'matte',selectedSize:'A3',quantity:2,price:{small:1}};
  const sessionStorage = {getItem:()=>JSON.stringify([item,{...item,selectedSize:'A1'}])};
  const {CartProvider} = load('src/apps/medposterhub/context/CartContext.tsx',{
    react:{createContext:()=>({}),useEffect(){},useState:f=>[typeof f==='function'?f():f,()=>{}]},
    'react/jsx-runtime':{jsx:(_,props)=>props.value},
    '../data/posters':{posters:[poster],calculateVariantPrice:p=>p.small}
  },{sessionStorage});
  const result = CartProvider({});
  assert.equal(result.totalPrice,1598);
  assert.equal(result.cart.length,1);
});
