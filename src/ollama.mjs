const base='http://127.0.0.1:11434';
async function request(path,body){
 const response=await fetch(base+path,{method:body?'POST':'GET',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(body?180000:5000)});
 if(!response.ok)throw new Error('Ollama HTTP '+response.status+': '+(await response.text()).slice(0,500));
 return response.json();
}
export async function models(){return (await request('/api/tags')).models.map(m=>m.name);}
export async function planStory(story,{language='en',characters=['Milo','Luna'],model}={}){
 if(typeof story!=='string'||!story.trim()||story.length>12000)throw new Error('Invalid story');
 if(!Array.isArray(characters)||!characters.length||characters.some(c=>typeof c!=='string'))throw new Error('Invalid characters');
 const available=await models();
 const chosen=model||['qwen3:8b','qwen3:4b'].find(m=>available.includes(m))||available[0];
 if(!chosen||!available.includes(chosen))throw new Error('No selected Ollama model installed');
 const actions=['idle','walk','wave','jump','talk'];
 const schema={type:'object',required:['scenes'],properties:{scenes:{type:'array',minItems:1,maxItems:12,items:{type:'object',required:['dialogue'],properties:{dialogue:{type:'array',minItems:1,maxItems:20,items:{type:'object',required:['speaker','text','action'],properties:{speaker:{enum:characters},text:{type:'string',minLength:1,maxLength:300},action:{enum:actions}}}}}}}}};
 const result=await request('/api/generate',{model:chosen,stream:false,format:schema,prompt:'Write a family-friendly cartoon script in '+language+'. Use only the supplied characters and actions. Story: '+JSON.stringify(story),options:{temperature:0.4}});
 const plan=JSON.parse(result.response);
 if(!Array.isArray(plan.scenes)||!plan.scenes.length||plan.scenes.length>12)throw new Error('Invalid scenes');
 for(const scene of plan.scenes){if(!Array.isArray(scene.dialogue)||!scene.dialogue.length||scene.dialogue.length>20)throw new Error('Invalid dialogue');for(const line of scene.dialogue){if(!characters.includes(line.speaker)||typeof line.text!=='string'||!line.text.trim()||line.text.length>300||!actions.includes(line.action))throw new Error('Invalid dialogue line');}}
 return {model:chosen,scenes:plan.scenes};
}
