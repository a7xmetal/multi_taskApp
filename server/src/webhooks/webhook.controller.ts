import {
   webHookService,
   createWebhookService,
   deleteWebhookService,
} from "./webhook.service";
import { asyncHandler } from "../common/utils/asyncHandler";
import { ApiResponse } from "../common/utils/ApiResponse";
import { Request, Response } from "express";

export const listWebhooks = asyncHandler(
   async (req: Request, res: Response) => {
      const organizationId = req.organization?.id;
      const webhooks = await webHookService(organizationId);
      return res.status(200).json(new ApiResponse("Webhooks found", webhooks));
   },
);

export const createWebHook = asyncHandler(
   async (req: Request, res: Response) => {
      const organizationId = req.organization?.id;
      const webhook = await createWebhookService(req.body, organizationId);
      return res.status(201).json(new ApiResponse("Webhook created", webhook));
   },
);

export const deleteWebHook = asyncHandler(
   async (req: Request, res: Response) => {
      const organizationId = req.organization?.id;
      const webhook = await deleteWebhookService(
         req.params.id as string,
         organizationId,
      );
      return res.status(200).json(new ApiResponse("Webhook deleted", webhook));
   },
);
