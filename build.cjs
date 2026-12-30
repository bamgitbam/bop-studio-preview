/* Node built-in modules only. Creates a self-contained offline file. */
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,out=process.argv[2]||path.join(root,'BOP Studio P0.2.2.html');
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
html=html.replace('<link rel="stylesheet" href="styles.css">','<style>'+fs.readFileSync(path.join(root,'styles.css'),'utf8')+'</style>');
let templates=fs.readFileSync(path.join(root,'templates.js'),'utf8');
for(const name of ['coastal-craftsman','coastal-kitchen']){
 const p='assets/'+name+'.webp';templates=templates.replace(p,'data:image/webp;base64,'+fs.readFileSync(path.join(root,p)).toString('base64'));
}
html=html.replace('<script src="templates.js"></script>','<script>'+templates+'</script>').replace('<script src="studio.js"></script>','<script>'+fs.readFileSync(path.join(root,'studio.js'),'utf8')+'</script>');
html=html.replace('<script src="planning.js"></script>','<script>'+fs.readFileSync(path.join(root,'planning.js'),'utf8')+'</script>');
fs.writeFileSync(out,html);console.log(out);
