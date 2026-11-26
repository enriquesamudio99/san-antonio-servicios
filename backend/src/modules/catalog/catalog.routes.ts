import { Router } from 'express';
import * as catalogController from './catalog.controller';

const catalogRouter = Router();

catalogRouter.get('/neighborhoods', catalogController.listNeighborhoods);
catalogRouter.get('/categories', catalogController.listCategories);

export default catalogRouter;
