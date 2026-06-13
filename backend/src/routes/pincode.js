import { Router } from 'express';
import { checkPincodePublic } from '../controllers/pincodeController.js';

const router = Router();

router.get('/check/:pincode', checkPincodePublic);

export default router;
