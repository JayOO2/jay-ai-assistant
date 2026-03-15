import { Request, Response } from 'express';
import { SystemInfoService } from '../services/systemInfoService';

/**
 * Get complete system information
 */
export const getSystemInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const systemInfo = await SystemInfoService.getCompleteSystemInfo();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: systemInfo,
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch system information', 
      details: error.message 
    });
  }
};

/**
 * Get server information only
 */
export const getServerInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const serverInfo = SystemInfoService.getServerInfo();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: serverInfo,
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch server information', 
      details: error.message 
    });
  }
};

/**
 * Get runtime information
 */
export const getRuntimeInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const runtimeInfo = SystemInfoService.getRuntimeInfo();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: runtimeInfo,
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch runtime information', 
      details: error.message 
    });
  }
};

/**
 * Get CPU information
 */
export const getCpuInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const cpuInfo = SystemInfoService.getCpuInfo();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: cpuInfo,
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch CPU information', 
      details: error.message 
    });
  }
};

/**
 * Get memory information
 */
export const getMemoryInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const memoryInfo = SystemInfoService.getMemoryInfo();
    const nodeMemoryInfo = SystemInfoService.getNodeMemoryInfo();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: {
        system: memoryInfo,
        node: nodeMemoryInfo,
      },
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch memory information', 
      details: error.message 
    });
  }
};

/**
 * Get disk information
 */
export const getDiskInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const diskInfo = await SystemInfoService.getDiskInfo();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: diskInfo,
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch disk information', 
      details: error.message 
    });
  }
};

/**
 * Get load average
 */
export const getLoadAverage = async (req: Request, res: Response): Promise<void> => {
  try {
    const loadAverage = SystemInfoService.getLoadAverage();
    
    res.json({
      code: 200,
      msg: 'Success',
      data: {
        '1min': loadAverage[0],
        '5min': loadAverage[1],
        '15min': loadAverage[2],
      },
    });
  } catch (error: any) {
    res.status(500).json({ 
      code: 500,
      msg: 'Failed to fetch load average', 
      details: error.message 
    });
  }
};
