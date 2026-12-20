import {makeHandler} from '../../server/collaborators.mjs';
export const config = {api:{bodyParser:{sizeLimit:'12kb'}}};
export default makeHandler({testMode:true});
