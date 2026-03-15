import os from 'os';
import process from 'process';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class SystemInfoService {
  /**
   * Get server information
   */
  static getServerInfo(): any {
    const hostname = os.hostname();
    const platform = os.platform();
    const architecture = os.arch();
    const networkInterfaces = os.networkInterfaces();
    
    // Get primary IP address
    let serverIp = '127.0.0.1';
    for (const [name, addresses] of Object.entries(networkInterfaces)) {
      if (addresses) {
        for (const addr of addresses) {
          if (addr.family === 'IPv4' && !addr.internal) {
            serverIp = addr.address;
            break;
          }
        }
      }
    }

    return {
      serverName: hostname,
      operatingSystem: `${platform} ${os.release()}`,
      serverIp,
      systemArchitecture: architecture,
    };
  }

  /**
   * Get Node.js runtime information
   */
  static getRuntimeInfo(): any {
    const startTime = process.uptime();
    const days = Math.floor(startTime / 86400);
    const hours = Math.floor((startTime % 86400) / 3600);
    const minutes = Math.floor((startTime % 3600) / 60);

    return {
      nodeName: 'Node.js',
      nodeVersion: process.version,
      startupTime: new Date(Date.now() - startTime * 1000).toISOString().replace('T', ' ').substring(0, 19),
      runtime: `${days} days, ${hours} hours and ${minutes} minutes`,
      installationPath: process.execPath,
      projectPath: process.cwd(),
      operatingParameters: process.execArgv.length > 0 ? process.execArgv : ['--max-old-space-size=4096'],
    };
  }

  /**
   * Get CPU information
   */
  static getCpuInfo(): any {
    const cpus = os.cpus();
    const cpuModel = cpus[0]?.model || 'Unknown';
    const cpuCores = cpus.length;
    
    // Calculate CPU usage
    let totalIdle = 0;
    let totalTick = 0;

    cpus.forEach(cpu => {
      for (const type in cpu.times) {
        totalTick += cpu.times[type as keyof typeof cpu.times];
      }
      totalIdle += cpu.times.idle;
    });

    const idle = totalIdle / cpuCores;
    const total = totalTick / cpuCores;
    const usage = 100 - ~~(100 * idle / total);

    return {
      cpuModel,
      cpuCores,
      cpuUsage: `${usage.toFixed(2)}%`,
      cpuUserUsage: `${((cpus[0]?.times.user / total) * 100).toFixed(2)}%`,
      cpuSystemUsage: `${((cpus[0]?.times.sys / total) * 100).toFixed(2)}%`,
      cpuCurrentWait: `${((cpus[0]?.times.idle / total) * 100).toFixed(2)}%`,
    };
  }

  /**
   * Get memory information
   */
  static getMemoryInfo(): any {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const usagePercent = (usedMemory / totalMemory) * 100;

    return {
      total: this.formatBytes(totalMemory),
      used: this.formatBytes(usedMemory),
      free: this.formatBytes(freeMemory),
      usage: `${usagePercent.toFixed(2)}%`,
    };
  }

  /**
   * Get Node.js memory usage
   */
  static getNodeMemoryInfo(): any {
    const memUsage = process.memoryUsage();

    return {
      total: this.formatBytes(memUsage.heapTotal),
      used: this.formatBytes(memUsage.heapUsed),
      free: this.formatBytes(memUsage.heapTotal - memUsage.heapUsed),
      usage: `${((memUsage.heapUsed / memUsage.heapTotal) * 100).toFixed(2)}%`,
      max: this.formatBytes(memUsage.heapTotal),
      rss: this.formatBytes(memUsage.rss),
      external: this.formatBytes(memUsage.external),
    };
  }

  /**
   * Get disk information (works on Unix-like systems)
   */
  static async getDiskInfo(): Promise<any> {
    try {
      // Try to get disk info (works on Linux/Mac)
      if (os.platform() !== 'win32') {
        const { stdout } = await execAsync('df -h / | tail -1');
        const parts = stdout.trim().split(/\s+/);
        
        return {
          filesystem: parts[0] || '/',
          total: parts[1] || 'N/A',
          used: parts[2] || 'N/A',
          available: parts[3] || 'N/A',
          usage: parts[4] || 'N/A',
          mountedOn: parts[5] || '/',
        };
      } else {
        // Windows fallback
        return {
          filesystem: 'C:',
          total: 'N/A',
          used: 'N/A',
          available: 'N/A',
          usage: 'N/A',
          mountedOn: 'C:',
        };
      }
    } catch (error) {
      return {
        filesystem: '/',
        total: 'N/A',
        used: 'N/A',
        available: 'N/A',
        usage: 'N/A',
        mountedOn: '/',
      };
    }
  }

  /**
   * Get complete system information
   */
  static async getCompleteSystemInfo(): Promise<any> {
    const serverInfo = this.getServerInfo();
    const runtimeInfo = this.getRuntimeInfo();
    const cpuInfo = this.getCpuInfo();
    const memoryInfo = this.getMemoryInfo();
    const nodeMemoryInfo = this.getNodeMemoryInfo();
    const diskInfo = await this.getDiskInfo();

    return {
      server: serverInfo,
      runtime: runtimeInfo,
      cpu: cpuInfo,
      memory: {
        system: memoryInfo,
        node: nodeMemoryInfo,
      },
      disk: diskInfo,
    };
  }

  /**
   * Format bytes to human-readable format
   */
  private static formatBytes(bytes: number, decimals: number = 2): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  /**
   * Get load average (Unix-like systems)
   */
  static getLoadAverage(): string[] {
    const loadavg = os.loadavg();
    return loadavg.map(load => load.toFixed(2));
  }

  /**
   * Get system uptime
   */
  static getSystemUptime(): string {
    const uptime = os.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);

    return `${days} days, ${hours} hours and ${minutes} minutes`;
  }
}
