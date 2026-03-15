import { cacheSet, cacheGet, cacheDel, cacheKeys } from '../config/redis';
import SysConfig from '../models/SysConfig';
import SysDictData from '../models/SysDictData';

const CONFIG_CACHE_PREFIX = 'sys_config:';
const DICT_CACHE_PREFIX = 'sys_dict:';

export class ConfigService {
  /**
   * Get config value by key
   */
  static async getConfigByKey(configKey: string): Promise<string | null> {
    // Try cache first
    const cacheKey = `${CONFIG_CACHE_PREFIX}${configKey}`;
    const cached = await cacheGet(cacheKey);
    
    if (cached) {
      return cached;
    }
    
    // Get from database
    const config = await SysConfig.findOne({ configKey });
    
    if (config) {
      // Store in cache
      await cacheSet(cacheKey, config.configValue);
      return config.configValue;
    }
    
    return null;
  }

  /**
   * Set config value
   */
  static async setConfig(configKey: string, configValue: string, configName?: string): Promise<void> {
    let config = await SysConfig.findOne({ configKey });
    
    if (config) {
      config.configValue = configValue;
      config.updateTime = new Date();
      await config.save();
    } else {
      config = new SysConfig({
        configKey,
        configValue,
        configName: configName || configKey,
      });
      await config.save();
    }
    
    // Update cache
    const cacheKey = `${CONFIG_CACHE_PREFIX}${configKey}`;
    await cacheSet(cacheKey, configValue);
  }

  /**
   * Delete config
   */
  static async deleteConfig(configKey: string): Promise<void> {
    await SysConfig.deleteOne({ configKey });
    
    // Remove from cache
    const cacheKey = `${CONFIG_CACHE_PREFIX}${configKey}`;
    await cacheDel(cacheKey);
  }

  /**
   * Get all configs
   */
  static async getAllConfigs(): Promise<any[]> {
    const configs = await SysConfig.find().sort({ configId: 1 });
    
    return configs.map(config => ({
      cacheKey: config.configKey,
      cacheValue: config.configValue,
      configName: config.configName,
      configType: config.configType,
      remark: config.remark,
    }));
  }

  /**
   * Refresh all configs to cache
   */
  static async refreshCache(): Promise<void> {
    const configs = await SysConfig.find();
    
    for (const config of configs) {
      const cacheKey = `${CONFIG_CACHE_PREFIX}${config.configKey}`;
      await cacheSet(cacheKey, config.configValue);
    }
  }

  /**
   * Clear config cache
   */
  static async clearCache(): Promise<void> {
    const pattern = `${CONFIG_CACHE_PREFIX}*`;
    const keys = await cacheKeys(pattern);
    
    for (const key of keys) {
      await cacheDel(key);
    }
  }
}

export class DictService {
  /**
   * Get dictionary data by type
   */
  static async getDictDataByType(dictType: string): Promise<any[]> {
    // Try cache first
    const cacheKey = `${DICT_CACHE_PREFIX}${dictType}`;
    const cached = await cacheGet(cacheKey);
    
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (error) {
        console.error('Error parsing dict cache:', error);
      }
    }
    
    // Get from database
    const dictData = await SysDictData.find({ dictType, status: '0' }).sort({ dictSort: 1 });
    
    const result = dictData.map(item => ({
      '@type': 'com.ruoyi.common.core.domain.entity.SysDictData',
      dictCode: item.dictCode,
      dictSort: item.dictSort,
      dictLabel: item.dictLabel,
      dictValue: item.dictValue,
      dictType: item.dictType,
      cssClass: item.cssClass,
      listClass: item.listClass,
      isDefault: item.isDefault,
      default: item.default,
      status: item.status,
      createBy: item.createBy,
      createTime: item.createTime,
      updateBy: item.updateBy,
      updateTime: item.updateTime,
      remark: item.remark,
      params: { '@type': 'java.util.HashMap' },
    }));
    
    // Store in cache
    await cacheSet(cacheKey, JSON.stringify(result));
    
    return result;
  }

  /**
   * Add dictionary data
   */
  static async addDictData(dictData: any): Promise<void> {
    const newDict = new SysDictData(dictData);
    await newDict.save();
    
    // Refresh cache for this type
    await this.refreshDictCache(dictData.dictType);
  }

  /**
   * Update dictionary data
   */
  static async updateDictData(dictCode: number, dictData: any): Promise<void> {
    const dict = await SysDictData.findOne({ dictCode });
    
    if (dict) {
      Object.assign(dict, dictData);
      dict.updateTime = new Date();
      await dict.save();
      
      // Refresh cache for this type
      await this.refreshDictCache(dict.dictType);
    }
  }

  /**
   * Delete dictionary data
   */
  static async deleteDictData(dictCode: number): Promise<void> {
    const dict = await SysDictData.findOne({ dictCode });
    
    if (dict) {
      const dictType = dict.dictType;
      await SysDictData.deleteOne({ dictCode });
      
      // Refresh cache for this type
      await this.refreshDictCache(dictType);
    }
  }

  /**
   * Refresh dictionary cache for a specific type
   */
  static async refreshDictCache(dictType: string): Promise<void> {
    const dictData = await SysDictData.find({ dictType, status: '0' }).sort({ dictSort: 1 });
    
    const result = dictData.map(item => ({
      '@type': 'com.ruoyi.common.core.domain.entity.SysDictData',
      dictCode: item.dictCode,
      dictSort: item.dictSort,
      dictLabel: item.dictLabel,
      dictValue: item.dictValue,
      dictType: item.dictType,
      cssClass: item.cssClass,
      listClass: item.listClass,
      isDefault: item.isDefault,
      default: item.default,
      status: item.status,
      createBy: item.createBy,
      createTime: item.createTime,
      params: { '@type': 'java.util.HashMap' },
    }));
    
    const cacheKey = `${DICT_CACHE_PREFIX}${dictType}`;
    await cacheSet(cacheKey, JSON.stringify(result));
  }

  /**
   * Get all dictionary types
   */
  static async getAllDictTypes(): Promise<string[]> {
    const dictTypes = await SysDictData.distinct('dictType');
    return dictTypes;
  }

  /**
   * Get all dictionaries with cache status
   */
  static async getAllDicts(): Promise<any> {
    const dictTypes = await this.getAllDictTypes();
    const result: any = {};
    
    for (const dictType of dictTypes) {
      const cacheKey = `${DICT_CACHE_PREFIX}${dictType}`;
      const cached = await cacheGet(cacheKey);
      
      result[dictType] = {
        cacheKey: dictType,
        cached: !!cached,
        data: cached ? JSON.parse(cached) : await this.getDictDataByType(dictType),
      };
    }
    
    return result;
  }

  /**
   * Refresh all dictionary caches
   */
  static async refreshAllCaches(): Promise<void> {
    const dictTypes = await this.getAllDictTypes();
    
    for (const dictType of dictTypes) {
      await this.refreshDictCache(dictType);
    }
  }

  /**
   * Clear dictionary cache
   */
  static async clearCache(dictType?: string): Promise<void> {
    if (dictType) {
      const cacheKey = `${DICT_CACHE_PREFIX}${dictType}`;
      await cacheDel(cacheKey);
    } else {
      const pattern = `${DICT_CACHE_PREFIX}*`;
      const keys = await cacheKeys(pattern);
      
      for (const key of keys) {
        await cacheDel(key);
      }
    }
  }
}
