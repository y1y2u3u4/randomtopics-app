import assert from 'node:assert/strict';
import {load} from './lib/load-typescript.mjs';
const storage=new Map();
const store={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const gtag=[], umami=[];
globalThis.sessionStorage=store;
globalThis.document={title:'Fixture',documentElement:{lang:'en'}};
globalThis.CustomEvent=class{constructor(type,options){this.type=type;this.detail=options.detail}};
globalThis.window={location:{hostname:'randomtopics.app',origin:'https://randomtopics.app',pathname:'/',search:''},sessionStorage:store,localStorage:store,dispatchEvent(){},setTimeout:(fn)=>fn(),
  gtag:(c,e,p)=>gtag.push(e),umami:{track:(e,p)=>umami.push([e,p])}};
const {track}=load('src/lib/track.ts',{'./coreUsage':{coreUsageEvents:()=>[]}});
const cases=[['generate_success','generate'],['copy_result','copy'],['share_result','share'],['share_click','share'],['qotd_share_card','share']];
for(const [legacy,canonical] of cases){
  gtag.length=0;umami.length=0;
  track(legacy,{tool_type:'random_topic',locale:'en',topic:'secret text'});
  assert.deepEqual(gtag,[legacy,canonical],`${legacy}: GA keeps old name + canonical`);
  assert.equal(umami.length,1);assert.equal(umami[0][0],canonical);
  assert.equal(umami[0][1].tool_type,'random_topic');assert.equal(umami[0][1].topic,undefined,'no free text to Umami');
  console.log('PASS',legacy,'->',canonical);
}
gtag.length=0;umami.length=0;track('generate_start',{});assert.deepEqual(gtag,['generate_start']);assert.equal(umami.length,0);console.log('PASS: non-funnel events stay GA-only');
window.location.search='?usage_qa=1';umami.length=0;track('generate_success',{});assert.equal(umami.length,0);console.log('PASS: QA traffic never reaches Umami');
window.location.search='';storage.clear();delete window.umami;let tries=0;window.setTimeout=(fn)=>{tries++;if(tries===2)window.umami={track:(e)=>umami.push([e])};fn();};
umami.length=0;track('copy_result',{});assert.deepEqual(umami,[['copy']]);console.log('PASS: waits for late Umami script');

// next_* recommendation events reach Umami with slot / from / target_path (2026-10-28).
window.umami={track:(e,p)=>umami.push([e,p])};
for (const name of ['next_card_click','next_result_click','next_locale_click']) {
  umami.length=0;track(name,{slot:'result_next',from:'/charades',target_path:'/this-or-that',generations:3,page_path:'/'});
  assert.equal(umami.length,1);assert.equal(umami[0][0],name);
  assert.deepEqual({...umami[0][1]},{slot:'result_next',from:'/charades',target_path:'/this-or-that',generations:3,page_path:'/'});
}
console.log('PASS: next_* events reach Umami with slot/from/target_path');

// {page}_use / {page}_share for the two 2026-10-28 tool pages reach Umami; look-alikes do not.
for (const name of ['magic_8_ball_use','magic_8_ball_share','random_pokemon_generator_use','random_pokemon_generator_share']) {
  umami.length=0;track(name,{tool_type:'x',share_method:'image',locale:'en'});
  assert.equal(umami.length,1);assert.equal(umami[0][0],name);
  assert.deepEqual({...umami[0][1]},{tool_type:'x',share_method:'image',locale:'en',page_path:'/'});
}
umami.length=0;track('magic_8_ball_other',{});track('random_nba_player_generator_use',{});assert.equal(umami.length,0);
console.log('PASS: magic_8_ball / random_pokemon_generator use+share events reach Umami');

// 2026-10-28: small random tools send {page}_use / {page}_share to Umami.
for (const name of ['random_letter_generator_use','random_group_generator_share','random_team_generator_use','decision_maker_share','number_randomizer_use','random_number_generator_share']) {
  umami.length=0;track(name,{tool_type:name});assert.equal(umami.length,1,name);
}
umami.length=0;track('decision_maker_other',{});assert.equal(umami.length,0);
console.log('PASS: small random tool use+share events reach Umami');
// Wheel family {page}_use / {page}_share reach Umami; look-alikes do not.
for (const name of ['yes_or_no_wheel_use','yes_or_no_wheel_share','food_wheel_use','raffle_wheel_share','classroom_name_picker_wheel_use','spin_the_wheel_custom_use','name_wheel_share','random_wheel_use','spin_the_wheel_share']) {
  umami.length=0;track(name,{tool_type:'x',share_method:'link',locale:'en'});
  assert.equal(umami.length,1);assert.equal(umami[0][0],name);
}
umami.length=0;track('food_wheel_other',{});track('raffle_wheel_use_extra',{});assert.equal(umami.length,0);
console.log('PASS: wheel family use+share events reach Umami');
// 2026-10-28 question-bank list pages: {page}_use / {page}_share reach Umami.
for (const name of ['would_you_rather_questions_use','would_you_rather_questions_share','truth_or_dare_questions_use','truth_or_dare_questions_share']) {
  umami.length=0;track(name,{tool_type:'x',share_method:'copy_link',locale:'en'});
  assert.equal(umami.length,1);assert.equal(umami[0][0],name);
}
umami.length=0;track('would_you_rather_questions_other',{});assert.equal(umami.length,0);
console.log('PASS: would_you_rather_questions / truth_or_dare_questions use+share events reach Umami');

// 2026-10-28 result-area actions on speech/debate pages reach Umami; look-alikes do not.
for (const name of ['speech_timer_start','speech_reroll','speech_rubric_open','debate_timer_start','debate_reroll']) {
  umami.length=0;track(name,{tool_type:'topic_generator',seconds:120});
  assert.equal(umami.length,1);assert.equal(umami[0][0],name);assert.equal(umami[0][1].seconds,120);
}
umami.length=0;track('speech_other',{});track('debate_rubric_open',{});assert.equal(umami.length,0);
console.log('PASS: speech/debate timer, reroll, rubric events reach Umami');

// 2026-12-03: /my-9-grid "How We See Each Other" 2-person events reach Umami without leaking free text.
for (const name of ['how_we_see_mode_open','how_we_see_lock_pass','how_we_see_partner_start','how_we_see_reveal','how_we_see_export']) {
  umami.length=0;track(name,{tool_type:'my_9_grid_how_we_see',share_method:'download',locale:'en',person_name:'Alex'});
  assert.equal(umami.length,1,name);assert.equal(umami[0][0],name);
  assert.equal(umami[0][1].tool_type,'my_9_grid_how_we_see');
  assert.equal(umami[0][1].person_name,undefined,'no free text to Umami');
}
umami.length=0;track('how_we_see_other',{});assert.equal(umami.length,0);
console.log('PASS: how_we_see_* 2-person grid events reach Umami');

// 2026-12-03: /random-sentence-generator "Idioms & Phrases Practice" events reach Umami without leaking free text.
for (const name of ['idioms_practice_mode_open','idioms_practice_draw','idioms_practice_reveal','idioms_practice_copy']) {
  umami.length=0;track(name,{tool_type:'random_sentence_idioms',content_source:'everyday',entry_point:'mode_toggle',locale:'en',idiom_text:'Break the ice'});
  assert.equal(umami.length,1,name);assert.equal(umami[0][0],name);
  assert.equal(umami[0][1].tool_type,'random_sentence_idioms');
  assert.equal(umami[0][1].content_source,'everyday');
  assert.equal(umami[0][1].idiom_text,undefined,'no free text to Umami');
}
umami.length=0;track('idioms_practice_other',{});assert.equal(umami.length,0);
console.log('PASS: idioms_practice_* events reach Umami');

// 2026-12-05: /bracket-maker "12-Team CFP Seeded Bracket" preset events reach Umami without leaking team names.
for (const name of ['cfp_bracket_select','cfp_bracket_complete','cfp_bracket_share_open','cfp_bracket_copy']) {
  umami.length=0;track(name,{tool_type:'bracket_maker',entry_point:'mode_tab',share_method:'link',board_key:'2026-12-05/randomtopics/college-football-playoff-seeded-bracket',locale:'en',team_name:'Secret Team'});
  assert.equal(umami.length,1,name);assert.equal(umami[0][0],name);
  assert.equal(umami[0][1].tool_type,'bracket_maker');
  assert.equal(umami[0][1].board_key,'2026-12-05/randomtopics/college-football-playoff-seeded-bracket');
  assert.equal(umami[0][1].team_name,undefined,'no free text to Umami');
}
umami.length=0;track('cfp_bracket_other',{});assert.equal(umami.length,0);
console.log('PASS: cfp_bracket_* events reach Umami');

// 2026-12-06: /mixtape-for-you track reorder event reaches Umami with board_key, excludes ?qa=1 and ?usage_qa=1, and leaks no song text.
umami.length=0;gtag.length=0;
track('mixtape_track_reorder',{tool_type:'mixtape_for_you',entry_point:'mobile_controls',content_source:'cross_side',reason:'down',board_key:'2026-12-06/randomtopics/reorder-mixtape-tracks-on-mobile',locale:'en',song_title:'Private Song'});
assert.equal(umami.length,1);assert.equal(umami[0][0],'mixtape_track_reorder');
assert.equal(umami[0][1].tool_type,'mixtape_for_you');
assert.equal(umami[0][1].entry_point,'mobile_controls');
assert.equal(umami[0][1].content_source,'cross_side');
assert.equal(umami[0][1].reason,'down');
assert.equal(umami[0][1].board_key,'2026-12-06/randomtopics/reorder-mixtape-tracks-on-mobile');
assert.equal(umami[0][1].song_title,undefined,'no free text to Umami');
window.location.search='?qa=1';umami.length=0;gtag.length=0;
track('mixtape_track_reorder',{tool_type:'mixtape_for_you',entry_point:'mobile_controls',board_key:'2026-12-06/randomtopics/reorder-mixtape-tracks-on-mobile',locale:'en'});
assert.equal(umami.length,0,'?qa=1 traffic never reaches Umami');
assert.deepEqual(gtag,['qa_mixtape_track_reorder']);
window.location.search='';storage.clear();
console.log('PASS: mixtape_track_reorder reaches Umami with board_key and excludes ?qa=1');

// 2026-12-07: G-RA-06 embed breakout click & landing reach both GA4 and Umami with path/src/locale, excluding ?qa=1 and free text.
for (const name of ['embed_breakout_click', 'embed_landing']) {
  umami.length = 0; gtag.length = 0;
  track(name, { path: '/spin-the-wheel', src: 'iframe', locale: 'en', topic: 'do not leak' });
  assert.deepEqual(gtag, [name], `${name} reaches GA4`);
  assert.equal(umami.length, 1, `${name} reaches Umami`);
  assert.equal(umami[0][0], name);
  assert.equal(umami[0][1].path, '/spin-the-wheel');
  assert.equal(umami[0][1].src, 'iframe');
  assert.equal(umami[0][1].locale, 'en');
  assert.equal(umami[0][1].topic, undefined, 'no free text to Umami');
}
umami.length = 0; track('embed_other', {}); assert.equal(umami.length, 0);
window.location.search = '?qa=1'; umami.length = 0; gtag.length = 0;
track('embed_landing', { path: '/', src: 'iframe', locale: 'en' });
assert.equal(umami.length, 0, '?qa=1 embed_landing never reaches Umami');
assert.deepEqual(gtag, ['qa_embed_landing']);
window.location.search = ''; storage.clear();
console.log('PASS: embed_breakout_click & embed_landing reach GA4 + Umami with path/src/locale');
