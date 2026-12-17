import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { Request } from 'express';
import AbstractServices from '../../../abstract/abstract.service';
import {
  cleanupLogsOlderThanDays,
  clearAllLogs,
  LOG_DIR,
} from '../../../utils/requestLogger/winstonConfig';
import { CrashTracker } from '../../../utils/requestLogger/crashTracker';
import { DATA_LIMIT } from '../../../utils/constants/projectConstants';

export interface ILogRecord {
  id: string;
  timestamp: string;
  method: string;
  status: number;
  api_route: string;
  latency: number;
  response_time: string;
  user_ip: string;
  user?: {
    type: 'admin' | 'public';
    name?: string | null;
    id?: number | string | null;
    identifier?: string | null;
  };
  request_body?: any;
  query?: any;
  response?: any;
  error?: {
    name?: string;
    message: string;
    stack?: string | null;
    status?: number;
  } | null;
  client_platform?: {
    os?: string;
    browser?: string;
    device?: string;
    user_agent?: string;
  };
  is_aborted?: boolean;
}

export interface ILogFilters {
  skip?: number;
  limit?: number;
  date?: string;
  start_date?: string;
  end_date?: string;
  method?: string;
  status?: string;
  user_type?: string;
  search?: string;
  route?: string;
  min_latency?: number;
  max_latency?: number;
  sort_by?: 'timestamp' | 'latency' | 'status';
  sort_order?: 'asc' | 'desc';
}

export default class AdminServerLogService extends AbstractServices {
  constructor() {
    super();
  }

  /**
   * Helper to retrieve all request log file paths (ensuring 7-day retention)
   */
  private getLogFilePaths(): string[] {
    // Proactively clean up files older than 7 days
    cleanupLogsOlderThanDays(7);

    if (!fs.existsSync(LOG_DIR)) return [];

    const files = fs
      .readdirSync(LOG_DIR)
      .filter((file) => file.startsWith('request-') && file.endsWith('.log'))
      .sort()
      .reverse(); // newest first

    return files.map((f) => path.join(LOG_DIR, f));
  }

  /**
   * Parse query parameters supporting both camelCase and snake_case aliases
   */
  private parseFilters(req: Request): ILogFilters {
    const skip = Math.max(0, Number(req.query.skip) || 0);
    const limit = Math.max(1, Math.min(200, Number(req.query.limit) || 50));

    const start_date = (req.query.start_date ||
      req.query.start_date ||
      req.query.from_date) as string | undefined;
    const end_date = (req.query.end_date ||
      req.query.end_date ||
      req.query.to_date) as string | undefined;
    const user_type = (req.query.user_Type || req.query.user_type) as
      | string
      | undefined;
    const method = req.query.method as string | undefined;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;
    const route = req.query.route as string | undefined;
    const date = req.query.date as string | undefined;

    const minLatencyRaw =
      req.query.minLatency !== undefined
        ? req.query.minLatency
        : req.query.min_latency;
    const max_latency_raw =
      req.query.maxLatency !== undefined
        ? req.query.maxLatency
        : req.query.max_latency;

    const min_latency =
      minLatencyRaw !== undefined && minLatencyRaw !== ''
        ? Number(minLatencyRaw)
        : undefined;
    const max_latency =
      max_latency_raw !== undefined && max_latency_raw !== ''
        ? Number(max_latency_raw)
        : undefined;

    const sortParam = (req.query.sort as string)?.toLowerCase();
    let sort_by: 'timestamp' | 'latency' | 'status' =
      ((req.query.sort_by || req.query.sort_by) as
        | 'timestamp'
        | 'latency'
        | 'status') || 'timestamp';
    let sort_order: 'asc' | 'desc' =
      ((req.query.sort_order || req.query.sort_order) as 'asc' | 'desc') ||
      'desc';

    if (sortParam) {
      if (sortParam === 'newest') {
        sort_by = 'timestamp';
        sort_order = 'desc';
      } else if (sortParam === 'oldest') {
        sort_by = 'timestamp';
        sort_order = 'asc';
      } else if (sortParam === 'slowest') {
        sort_by = 'latency';
        sort_order = 'desc';
      } else if (sortParam === 'fastest') {
        sort_by = 'latency';
        sort_order = 'asc';
      }
    }

    return {
      skip,
      limit,
      date,
      start_date,
      end_date,
      method,
      status,
      user_type,
      search,
      route,
      min_latency,
      max_latency,
      sort_by,
      sort_order,
    };
  }

  /**
   * Read and parse logs from disk into structured objects
   */
  private async readLogEntries(
    filePaths: string[],
    includeResponse = false,
  ): Promise<ILogRecord[]> {
    const records: ILogRecord[] = [];

    for (const filePath of filePaths) {
      if (!fs.existsSync(filePath)) continue;

      const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity,
      });

      for await (const line of rl) {
        if (!line.trim()) continue;
        try {
          const parsed = JSON.parse(line);
          const entry: ILogRecord = {
            id: parsed.id || parsed.requestId || '',
            timestamp: parsed.timestamp || '',
            method: (parsed.method || 'GET').toUpperCase(),
            status: Number(parsed.status) || 200,
            api_route: parsed.apiRoute || parsed.route || '',
            latency: Number(parsed.latency) || 0,
            response_time: parsed.responseTime || `${parsed.latency || 0} ms`,
            user_ip: parsed.userIp || parsed.ip || '',
            user: parsed.user || { type: 'public', name: null, id: null },
            request_body: parsed.requestBody,
            query: parsed.query,
            response: includeResponse ? parsed.response : undefined,
            error: parsed.error || null,
            client_platform: parsed.clientPlatform,
            is_aborted: Boolean(parsed.isAborted),
          };

          if (entry.timestamp) {
            // Exclude OPTIONS requests and server-logs endpoints to prevent recursive noise
            if (entry.method === 'OPTIONS') continue;
            const cleanRoute = (entry.api_route || '')
              .split('?')[0]
              .toLowerCase();
            if (
              cleanRoute.includes('/server-logs') ||
              cleanRoute.includes('/request-logs') ||
              cleanRoute.includes('/admin/logs')
            ) {
              continue;
            }

            records.push(entry);
          }
        } catch {
          // ignore corrupted lines
        }
      }
    }

    return records;
  }

  /**
   * Filter records according to user query parameters
   */
  private filterRecords(
    records: ILogRecord[],
    filters: ILogFilters,
  ): ILogRecord[] {
    return records.filter((rec) => {
      // Date filter
      if (filters.date) {
        if (!rec.timestamp.startsWith(filters.date)) return false;
      }
      if (filters.start_date) {
        if (new Date(rec.timestamp) < new Date(filters.start_date))
          return false;
      }
      if (filters.end_date) {
        const end = new Date(filters.end_date);
        end.setHours(23, 59, 59, 999);
        if (new Date(rec.timestamp) > end) return false;
      }

      // Method filter
      if (filters.method && filters.method !== 'ALL') {
        if (rec.method.toUpperCase() !== filters.method.toUpperCase())
          return false;
      }

      // Status filter
      if (filters.status && filters.status !== 'ALL') {
        const statusUpper = filters.status.toUpperCase();
        if (statusUpper === 'SUCCESS') {
          if (rec.status >= 400) return false;
        } else if (statusUpper === 'ERROR') {
          if (rec.status < 400) return false;
        } else if (statusUpper === '2XX') {
          if (rec.status < 200 || rec.status >= 300) return false;
        } else if (statusUpper === '3XX') {
          if (rec.status < 300 || rec.status >= 400) return false;
        } else if (statusUpper === '4XX') {
          if (rec.status < 400 || rec.status >= 500) return false;
        } else if (statusUpper === '5XX') {
          if (rec.status < 500) return false;
        } else {
          const numStatus = Number(filters.status);
          if (!isNaN(numStatus) && rec.status !== numStatus) return false;
        }
      }

      // User type filter
      if (filters.user_type && filters.user_type !== 'ALL') {
        const expectedType = filters.user_type.toLowerCase();
        if ((rec.user?.type || 'public').toLowerCase() !== expectedType)
          return false;
      }

      // Search keyword filter (searches route, IP, user name, id)
      if (filters.search) {
        const q = filters.search.toLowerCase().trim();
        if (q) {
          const routeMatch = rec.api_route?.toLowerCase().includes(q);
          const ipMatch = rec.user_ip?.toLowerCase().includes(q);
          const userMatch = rec.user?.name?.toLowerCase().includes(q);
          const idMatch = rec.id?.toLowerCase().includes(q);
          if (!routeMatch && !ipMatch && !userMatch && !idMatch) return false;
        }
      }

      // Route specific filter
      if (filters.route) {
        const r = filters.route.toLowerCase().trim();
        if (r && !rec.api_route?.toLowerCase().includes(r)) return false;
      }

      // Latency filter
      if (
        filters.min_latency !== undefined &&
        rec.latency < filters.min_latency
      )
        return false;
      if (
        filters.max_latency !== undefined &&
        rec.latency > filters.max_latency
      )
        return false;

      return true;
    });
  }

  /**
   * Sort records
   */
  private sortRecords(
    records: ILogRecord[],
    sortBy: 'timestamp' | 'latency' | 'status' = 'timestamp',
    order: 'asc' | 'desc' = 'desc',
  ): ILogRecord[] {
    const factor = order === 'asc' ? 1 : -1;

    return [...records].sort((a, b) => {
      if (sortBy === 'latency') {
        return (a.latency - b.latency) * factor;
      }
      if (sortBy === 'status') {
        return (a.status - b.status) * factor;
      }
      // default timestamp
      return (
        (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) *
        factor
      );
    });
  }

  /**
   * Compute comprehensive analytics matching the 4 UI tabs:
   * 1. Hourly Traffic (24 hours: 00:00 to 23:00)
   * 2. Breakdown (HTTP Method, User Type, Status Class)
   * 3. Endpoints (Most visited, Slowest, Error prone)
   * 4. Clients (Browsers, Operating Systems, Devices)
   */
  private computeAnalytics(records: ILogRecord[]) {
    const totalRequests = records.length;
    let totalLatency = 0;
    let minLatency = records.length ? Infinity : 0;
    let maxLatency = 0;
    let successCount = 0;
    let errorCount = 0;

    const latencies: number[] = [];

    // 1. Initialize full 24-hour distribution (00:00 - 23:00) so UI charts render smoothly
    const hourlyTraffic: Record<
      string,
      { hour: string; total: number; success: number; error: number }
    > = {};
    for (let h = 0; h < 24; h++) {
      const hh = String(h).padStart(2, '0') + ':00';
      hourlyTraffic[hh] = { hour: hh, total: 0, success: 0, error: 0 };
    }

    // 2. Breakdown categories
    const byUserType: Record<string, number> = {
      admin: 0,
      public: 0,
    };
    const byMethod: Record<string, number> = {
      GET: 0,
      POST: 0,
      PATCH: 0,
      DELETE: 0,
      PUT: 0,
    };
    const byStatusClass: Record<string, number> = {
      '2xx': 0,
      '3xx': 0,
      '4xx': 0,
      '5xx': 0,
    };
    const byStatusCode: Record<string, number> = {};

    // 3. Endpoints tracking
    const endpointMap: Map<
      string,
      { count: number; totalLatency: number; errors: number }
    > = new Map();

    // 4. Client tracking
    const browserMap: Record<string, number> = {};
    const osMap: Record<string, number> = {};
    const deviceMap: Record<string, number> = {};

    for (const rec of records) {
      // Latency metrics
      totalLatency += rec.latency;
      if (rec.latency < minLatency) minLatency = rec.latency;
      if (rec.latency > maxLatency) maxLatency = rec.latency;
      latencies.push(rec.latency);

      // Success vs Error
      if (rec.status < 400) {
        successCount++;
      } else {
        errorCount++;
      }

      // Status code distribution
      const statusKey = String(rec.status);
      byStatusCode[statusKey] = (byStatusCode[statusKey] || 0) + 1;

      // Status class distribution (2xx, 3xx, 4xx, 5xx)
      if (rec.status >= 200 && rec.status < 300) {
        byStatusClass['2xx'] = (byStatusClass['2xx'] || 0) + 1;
      } else if (rec.status >= 300 && rec.status < 400) {
        byStatusClass['3xx'] = (byStatusClass['3xx'] || 0) + 1;
      } else if (rec.status >= 400 && rec.status < 500) {
        byStatusClass['4xx'] = (byStatusClass['4xx'] || 0) + 1;
      } else if (rec.status >= 500) {
        byStatusClass['5xx'] = (byStatusClass['5xx'] || 0) + 1;
      }

      // Method distribution
      const methodKey = rec.method.toUpperCase();
      byMethod[methodKey] = (byMethod[methodKey] || 0) + 1;

      // User type distribution
      const uType = (rec.user?.type || 'public').toLowerCase();
      byUserType[uType] = (byUserType[uType] || 0) + 1;

      // Hourly traffic (00:00 to 23:00)
      if (rec.timestamp) {
        const hour = rec.timestamp.slice(11, 13) + ':00';
        if (hourlyTraffic[hour]) {
          hourlyTraffic[hour].total++;
          if (rec.status < 400) {
            hourlyTraffic[hour].success++;
          } else {
            hourlyTraffic[hour].error++;
          }
        }
      }

      // Endpoint stats
      const baseRoute = rec.api_route?.split('?')[0] || 'unknown';
      const existingEndpoint = endpointMap.get(baseRoute) || {
        count: 0,
        totalLatency: 0,
        errors: 0,
      };
      existingEndpoint.count++;
      existingEndpoint.totalLatency += rec.latency;
      if (rec.status >= 400) existingEndpoint.errors++;
      endpointMap.set(baseRoute, existingEndpoint);

      // Client platform stats
      if (rec.client_platform) {
        const browser = rec.client_platform.browser || 'unknown';
        const os = rec.client_platform.os || 'unknown';
        const device = rec.client_platform.device || 'Desktop';
        browserMap[browser] = (browserMap[browser] || 0) + 1;
        osMap[os] = (osMap[os] || 0) + 1;
        deviceMap[device] = (deviceMap[device] || 0) + 1;
      }
    }

    // Average and P95 latency
    const avgResponseTime =
      totalRequests > 0 ? Number((totalLatency / totalRequests).toFixed(2)) : 0;
    latencies.sort((a, b) => a - b);
    const p95Index = Math.floor(latencies.length * 0.95);
    const p95ResponseTime = latencies.length > 0 ? latencies[p95Index] : 0;
    const successRate =
      totalRequests > 0
        ? ((successCount / totalRequests) * 100).toFixed(1) + '%'
        : '100%';

    // Helper to compute percentage shares
    const calcPct = (count: number) =>
      totalRequests > 0
        ? Number(((count / totalRequests) * 100).toFixed(1))
        : 0;

    // Breakdown percentages
    const breakdown = {
      methods: {
        counts: byMethod,
        percentages: {
          GET: calcPct(byMethod.GET || 0),
          POST: calcPct(byMethod.POST || 0),
          PATCH: calcPct(byMethod.PATCH || 0),
          DELETE: calcPct(byMethod.DELETE || 0),
          PUT: calcPct(byMethod.PUT || 0),
        },
      },
      userTypes: {
        counts: byUserType,
        percentages: {
          admin: calcPct(byUserType.admin || 0),
          public: calcPct(byUserType.public || 0),
        },
      },
      statusClasses: {
        counts: byStatusClass,
        percentages: {
          '2xx': calcPct(byStatusClass['2xx'] || 0),
          '3xx': calcPct(byStatusClass['3xx'] || 0),
          '4xx': calcPct(byStatusClass['4xx'] || 0),
          '5xx': calcPct(byStatusClass['5xx'] || 0),
        },
      },
      byStatusCode,
    };

    // Endpoint analytics rankings
    const endpointList = Array.from(endpointMap.entries()).map(
      ([route, data]) => {
        const avgLat = Number((data.totalLatency / data.count).toFixed(1));
        const errShare = Number(((data.errors / data.count) * 100).toFixed(1));
        return {
          route,
          calls: data.count,
          count: data.count,
          avgLatency: `${avgLat} ms`,
          avgLatencyMs: avgLat,
          errorCount: data.errors,
          errorRate: `${errShare}%`,
          errorRateNum: errShare,
        };
      },
    );

    const mostVisited = [...endpointList]
      .sort((a, b) => b.calls - a.calls)
      .slice(0, 10);
    const slowest = [...endpointList]
      .sort((a, b) => b.avgLatencyMs - a.avgLatencyMs)
      .slice(0, 5);
    const errorProne = [...endpointList]
      .filter((e) => e.errorCount > 0)
      .sort(
        (a, b) =>
          b.errorRateNum - a.errorRateNum || b.errorCount - a.errorCount,
      )
      .slice(0, 5);

    // Clients analytics
    const topBrowsers = Object.entries(browserMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        percentage: `${calcPct(count)}%`,
      }));

    const topOS = Object.entries(osMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        percentage: `${calcPct(count)}%`,
      }));

    const devices = Object.entries(deviceMap)
      .sort(([, a], [, b]) => b - a)
      .map(([name, count]) => ({
        name,
        count,
        percentage: `${calcPct(count)}%`,
      }));

    return {
      summary: {
        totalRequests,
        successRequests: successCount,
        errorRequests: errorCount,
        successRate,
        avgResponseTime: `${avgResponseTime} ms`,
        minResponseTime: `${minLatency === Infinity ? 0 : minLatency} ms`,
        maxResponseTime: `${maxLatency} ms`,
        p95ResponseTime: `${p95ResponseTime} ms`,
      },
      trafficAnalytics: {
        breakdown,
        hourlyTraffic: Object.values(hourlyTraffic),
      },
      endpointAnalytics: {
        mostVisited,
        slowest,
        errorProne,
      },
      clientPlatformAnalytics: {
        topBrowsers,
        topOS,
        devices,
      },
    };
  }

  /**
   * API 1: Traffic Analytics Dashboard API
   * GET /api/v1/admin/administration/server-logs/dashboard
   */
  public async getDashboardAnalytics(req: Request) {
    const filters = this.parseFilters(req);
    const filePaths = this.getLogFilePaths();
    const allRecords = await this.readLogEntries(filePaths);
    const filteredRecords = this.filterRecords(allRecords, filters);

    const analytics = this.computeAnalytics(filteredRecords);
    const lastCrash = CrashTracker.getInstance().getLastCrash();

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'Traffic analytics dashboard retrieved successfully',
      data: {
        ...analytics.summary,
        trafficAnalytics: analytics.trafficAnalytics,
        endpointAnalytics: analytics.endpointAnalytics,
        clientPlatformAnalytics: analytics.clientPlatformAnalytics,
        lastCrashAlert: lastCrash
          ? {
              occurredAt: lastCrash.timestamp,
              reason: lastCrash.crashReason.message,
              lastCallEndpoint: lastCrash.lastCall?.apiRoute || null,
              lastCallMethod: lastCrash.lastCall?.method || null,
              viewCrashDetails: `/api/v1/admin/administration/server-logs/last-crash`,
            }
          : null,
      },
    };
  }

  /**
   * API 2: Request List Stream API
   * GET /api/v1/admin/administration/server-logs/requests
   */
  public async getRequestList(req: Request) {
    const filters = this.parseFilters(req);
    const filePaths = this.getLogFilePaths();
    const allRecords = await this.readLogEntries(filePaths);
    const filteredRecords = this.filterRecords(allRecords, filters);

    const sortedRecords = this.sortRecords(
      filteredRecords,
      filters.sort_by,
      filters.sort_order,
    );

    const total = sortedRecords.length;
    const limit = filters.limit || DATA_LIMIT;
    const skip = filters.skip || 0;
    const request_stream = sortedRecords.slice(skip, skip + limit);

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'Live request stream retrieved successfully',
      total,
      data: request_stream,
    };
  }

  /**
   * Combined API (Backward-compatible default):
   * GET /api/v1/admin/administration/server-logs
   */
  public async getLogs(req: Request) {
    const filters = this.parseFilters(req);
    const filePaths = this.getLogFilePaths();
    const allRecords = await this.readLogEntries(filePaths);
    const filteredRecords = this.filterRecords(allRecords, filters);

    const analytics = this.computeAnalytics(filteredRecords);
    const sortedRecords = this.sortRecords(
      filteredRecords,
      filters.sort_by,
      filters.sort_order,
    );

    const total_count = sortedRecords.length;
    const limit = filters.limit || DATA_LIMIT;
    const skip = filters.skip || 0;
    const request_stream = sortedRecords.slice(skip, skip + limit);

    const lastCrash = CrashTracker.getInstance().getLastCrash();

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'Server logs retrieved successfully',
      data: {
        ...analytics.summary,
        traffic_analytics: analytics.trafficAnalytics,
        endpoint_analytics: analytics.endpointAnalytics,
        client_platform_analytics: analytics.clientPlatformAnalytics,
        lastCrashAlert: lastCrash
          ? {
              occurred_at: lastCrash.timestamp,
              reason: lastCrash.crashReason.message,
              last_call_endpoint: lastCrash.lastCall?.apiRoute || null,
              last_call_method: lastCrash.lastCall?.method || null,
              view_crash_details: `/api/v1/admin/administration/server-logs/last-crash`,
            }
          : null,
        request_stream,
        total: total_count,
      },
    };
  }

  /**
   * Single Log / Crash Details API
   * GET /api/v1/admin/administration/server-logs/:id
   */
  public async getSingleLog(req: Request) {
    const { id } = req.params;

    // Special identifier for last crash
    if (id === 'last-crash' || id === 'crash') {
      const crashData = CrashTracker.getInstance().getLastCrash();
      if (!crashData) {
        return {
          success: false,
          code: this.StatusCode.HTTP_NOT_FOUND,
          message: 'No server crash has been recorded yet',
          data: null,
        };
      }
      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: 'Last server crash details retrieved successfully',
        data: crashData,
      };
    }

    const filePaths = this.getLogFilePaths();
    let record: ILogRecord | null = null;

    for (const filePath of filePaths) {
      if (!fs.existsSync(filePath)) continue;

      const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity,
      });

      for await (const line of rl) {
        if (!line.trim() || !line.includes(id)) continue;
        try {
          const parsed = JSON.parse(line);
          const parsedId = parsed.id || parsed.requestId;
          if (parsedId === id) {
            record = {
              id: parsedId,
              timestamp: parsed.timestamp || '',
              method: (parsed.method || 'GET').toUpperCase(),
              status: Number(parsed.status) || 200,
              api_route: parsed.apiRoute || parsed.route || '',
              latency: Number(parsed.latency) || 0,
              response_time: parsed.responseTime || `${parsed.latency || 0} ms`,
              user_ip: parsed.userIp || parsed.ip || '',
              user: parsed.user || { type: 'public', name: null, id: null },
              request_body: parsed.requestBody,
              query: parsed.query,
              response: parsed.response,
              error: parsed.error || null,
              client_platform: parsed.clientPlatform,
              is_aborted: Boolean(parsed.isAborted),
            };
            break;
          }
        } catch {
          // ignore corrupted lines
        }
      }

      if (record) {
        break;
      }
    }

    if (!record) {
      return {
        success: false,
        code: this.StatusCode.HTTP_NOT_FOUND,
        message: `Log entry with ID "${id}" was not found`,
        data: null,
      };
    }

    // Check if this record matches the last crash call
    const lastCrash = CrashTracker.getInstance().getLastCrash();
    const relatedCrash = lastCrash?.lastCall?.id === id ? lastCrash : null;

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'Log entry retrieved successfully',
      data: {
        ...record,
        relatedCrash: relatedCrash
          ? {
              crashTimestamp: relatedCrash.timestamp,
              crashReason: relatedCrash.crashReason,
              systemInfo: relatedCrash.systemInfo,
            }
          : null,
      },
    };
  }

  /**
   * API 3: Delete / Reset Logs API
   * POST & DELETE /api/v1/admin/administration/server-logs/reset
   */
  public async deleteAllLogs(_req: Request) {
    const { deletedFiles, freedBytes } = clearAllLogs();
    CrashTracker.getInstance().clearLastCrash();

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'All request and crash logs have been deleted successfully',
      data: {
        deletedFilesCount: deletedFiles.length,
        deletedFiles,
        freedMegabytes: Number((freedBytes / (1024 * 1024)).toFixed(2)),
      },
    };
  }
}
