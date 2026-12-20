import {makeHandler} from '../../server/collaborators.mjs';
export const config = {api:{bodyParser:{sizeLimit:'12kb'}}};
export default makeHandler({form:'warranty',testMode:true});
