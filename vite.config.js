import {defineConfig,loadEnv} from 'vite';
import {makeHandler} from './server/collaborators.mjs';
import {resolve} from 'node:path';
export default defineConfig(({mode})=>({
  plugins: [{name:'collaborators-api',configureServer(server){
    for(const endpoint of ['/test/api/colaboradores','/api/colaboradores','/test/api/garantias','/api/garantias']) {
      const handler=makeHandler({env:{...loadEnv(mode,process.cwd(),''),...process.env},testMode:endpoint.startsWith('/test/'),form:endpoint.endsWith('/garantias')?'warranty':'collaborators'});
      server.middlewares.use(endpoint,(req,res,next)=>{
        if(req.url.split('?')[0]!=='/' && req.url.split('?')[0]!=='')return next();
        res.status=code=>{res.statusCode=code;return res;};
        res.json=data=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));};
        handler(req,res).catch(()=>{res.statusCode=500;res.end();});
      });
    }
  }}, {
    name: 'exclude-test-from-search',
    apply: 'serve',
    transformIndexHtml(html, context) {
      return /^\/test(?:\/|\?|$)/.test(context.originalUrl || context.path)
        ? html.replace('index,follow,max-image-preview:large', 'noindex,nofollow')
        : html;
    }
  }],
  build:{rollupOptions:{input:{main:resolve('index.html'),viewer:resolve('viewer.html')}}}}));
