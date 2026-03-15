import { Request, Response } from 'express';
import { ConfigService, DictService } from '../services/configService';

// ============ Config Controllers ============

export const getAllConfigs = async (req: Request, res: Response): Promise<void> => {
  try {
    const configs = await ConfigService.getAllConfigs();
    
    res.json({
      cacheName: 'sys_config',
      configs,
      total: configs.length,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch configs', details: error.message });
  }
};

export const getConfigByKey = async (req: Request, res: Response): Promise<void> => {
  try {
    const configKey = typeof req.params.key === 'string' ? req.params.key : req.params.key[0];
    const value = await ConfigService.getConfigByKey(configKey);
    
    if (value === null) {
      res.status(404).json({ error: 'Config not found' });
      return;
    }

    res.json({
      cacheKey: configKey,
      cacheValue: value,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch config', details: error.message });
  }
};

export const setConfig = async (req: Request, res: Response): Promise<void> => {
  try {
    const { configKey, configValue, configName } = req.body;
    
    await ConfigService.setConfig(configKey, configValue, configName);
    
    res.json({ message: 'Config saved successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to save config', details: error.message });
  }
};

export const deleteConfig = async (req: Request, res: Response): Promise<void> => {
  try {
    const configKey = typeof req.params.key === 'string' ? req.params.key : req.params.key[0];
    
    await ConfigService.deleteConfig(configKey);
    
    res.json({ message: 'Config deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete config', details: error.message });
  }
};

export const refreshConfigCache = async (req: Request, res: Response): Promise<void> => {
  try {
    await ConfigService.refreshCache();
    
    res.json({ message: 'Config cache refreshed successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to refresh cache', details: error.message });
  }
};

export const clearConfigCache = async (req: Request, res: Response): Promise<void> => {
  try {
    await ConfigService.clearCache();
    
    res.json({ message: 'Config cache cleared successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to clear cache', details: error.message });
  }
};

// ============ Dictionary Controllers ============

export const getAllDicts = async (req: Request, res: Response): Promise<void> => {
  try {
    const dicts = await DictService.getAllDicts();
    
    res.json({
      cacheName: 'sys_dict',
      dicts,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch dictionaries', details: error.message });
  }
};

export const getDictByType = async (req: Request, res: Response): Promise<void> => {
  try {
    const dictType = typeof req.params.type === 'string' ? req.params.type : req.params.type[0];
    const data = await DictService.getDictDataByType(dictType);
    
    res.json({
      cacheKey: dictType,
      cacheValue: data,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch dictionary', details: error.message });
  }
};

export const addDictData = async (req: Request, res: Response): Promise<void> => {
  try {
    await DictService.addDictData(req.body);
    
    res.json({ message: 'Dictionary data added successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to add dictionary data', details: error.message });
  }
};

export const updateDictData = async (req: Request, res: Response): Promise<void> => {
  try {
    const dictCode = parseInt(typeof req.params.code === 'string' ? req.params.code : req.params.code[0]);
    
    await DictService.updateDictData(dictCode, req.body);
    
    res.json({ message: 'Dictionary data updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update dictionary data', details: error.message });
  }
};

export const deleteDictData = async (req: Request, res: Response): Promise<void> => {
  try {
    const dictCode = parseInt(typeof req.params.code === 'string' ? req.params.code : req.params.code[0]);
    
    await DictService.deleteDictData(dictCode);
    
    res.json({ message: 'Dictionary data deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete dictionary data', details: error.message });
  }
};

export const refreshDictCache = async (req: Request, res: Response): Promise<void> => {
  try {
    const dictType = req.params.type ? 
      (typeof req.params.type === 'string' ? req.params.type : req.params.type[0]) : 
      undefined;
    
    if (dictType) {
      await DictService.refreshDictCache(dictType);
    } else {
      await DictService.refreshAllCaches();
    }
    
    res.json({ message: 'Dictionary cache refreshed successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to refresh cache', details: error.message });
  }
};

export const clearDictCache = async (req: Request, res: Response): Promise<void> => {
  try {
    const dictType = req.params.type ? 
      (typeof req.params.type === 'string' ? req.params.type : req.params.type[0]) : 
      undefined;
    
    await DictService.clearCache(dictType);
    
    res.json({ message: 'Dictionary cache cleared successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to clear cache', details: error.message });
  }
};
