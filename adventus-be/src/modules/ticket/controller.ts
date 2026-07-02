import { Request, Response } from 'express';
import * as ticketService from './service';
import { Prisma } from '../../generated/prisma/client';

export const createTicket = async (req: Request, res: Response) => {
  try {
    const ticket = await ticketService.create(req.body);
    res.status(201).json(ticket);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        res.status(409).json({ success: false, message: 'Ticket already exists', errors: [] });
        return;
      }
    }
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};

export const getTickets = async (req: Request, res: Response) => {
  try {
    const filters = {
      status: req.query.status as string | undefined,
      priority: req.query.priority as string | undefined,
    };
    const tickets = await ticketService.getAll(filters as any);
    res.json(tickets);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};

export const getTicketById = async (req: Request, res: Response) => {
  try {
    const ticket = await ticketService.getById(req.params.id as string);
    if (!ticket) {
      res.status(404).json({ success: false, message: 'Ticket not found', errors: [] });
      return;
    }
    res.json(ticket);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};

export const updateTicketStatus = async (req: Request, res: Response) => {
  try {
    const ticket = await ticketService.updateStatus(req.params.id as string, req.body.status);
    res.json(ticket);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
      res.status(404).json({ success: false, message: 'Ticket not found', errors: [] });
      return;
    }
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};

export const assignTicketAgent = async (req: Request, res: Response) => {
  try {
    const ticket = await ticketService.assignAgent(req.params.id as string, req.body.agentId);
    res.json(ticket);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') {
        res.status(404).json({ success: false, message: 'Ticket not found', errors: [] });
        return;
      }
      if (err.code === 'P2003') {
        res.status(400).json({ success: false, message: 'Agent not found', errors: [] });
        return;
      }
    }
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};
