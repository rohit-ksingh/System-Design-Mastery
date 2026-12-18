const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({});
for(const file of ['data.js','upgrades.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),ctx,{timeout:1000});
module.exports={
 index(name){return vm.runInContext('exercises.findIndex(x=>x[0]==='+JSON.stringify(name)+')',ctx);},
 tests(index){return ctx.testSource(index);}
};
