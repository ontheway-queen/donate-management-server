import {
  and,
  between,
  countDistinct,
  desc,
  eq,
  ilike,
  or,
  sql,
  SQL,
} from "drizzle-orm";
import { auditTrail, users } from "../../database/schema";
import { TDB } from "../../utils/common/commonTypes";
import { DATA_LIMIT } from "../../utils/constants/projectConstants";
import {
  ICreateAuditTrail,
  IGetAuditTrailFilter,
} from "../../utils/modelTypes/commonModelTypes/auditTrailModel.types";

export * from "../../utils/modelTypes/commonModelTypes/auditTrailModel.types";

export default class AuditTrailModel {
  private db: TDB;

  constructor(db: TDB) {
    this.db = db;
  }

  // Create Audit Trail Record
  public async createAudit(
    payload: ICreateAuditTrail,
  ): Promise<{ id: number }[]> {
    return await this.db
      .insert(auditTrail)
      .values(payload)
      .returning({ id: auditTrail.id });
  }

  // Get Audit Trail Records with Filters and Pagination
  public async getAudits(filter: IGetAuditTrailFilter) {
    const {
      created_by,
      source,
      type,
      from_date,
      to_date,
      filter: searchFilter,
      limit,
      skip,
      with_total,
    } = filter;

    const conditions: SQL[] = [];
    if (created_by) conditions.push(eq(auditTrail.created_by, created_by));
    if (source) conditions.push(eq(auditTrail.source, source));
    if (type) conditions.push(eq(auditTrail.type, type));
    if (from_date && to_date) {
      conditions.push(
        between(auditTrail.created_at, new Date(from_date), new Date(to_date)),
      );
    }
    if (searchFilter) {
      const trimmed = `%${searchFilter.trim()}%`;
      conditions.push(
        or(ilike(auditTrail.details, trimmed), ilike(users.name, trimmed))!,
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const data = await this.db
      .select({
        id: auditTrail.id,
        created_by: auditTrail.created_by,
        type: auditTrail.type,
        source: auditTrail.source,
        details: auditTrail.details,
        payload: auditTrail.payload,
        created_at: auditTrail.created_at,
        creator_name: sql<string | null>`${users.name}`,
        creator_email: sql<string | null>`${users.email}`,
      })
      .from(auditTrail)
      .leftJoin(users, eq(auditTrail.created_by, users.id))
      .where(whereClause)
      .orderBy(desc(auditTrail.id))
      .limit(limit || DATA_LIMIT)
      .offset(skip || 0);

    let total = 0;
    if (with_total) {
      const [totalRow] = await this.db
        .select({ total: countDistinct(auditTrail.id) })
        .from(auditTrail)
        .leftJoin(users, eq(auditTrail.created_by, users.id))
        .where(whereClause);
      total = totalRow ? Number(totalRow.total) : 0;
    }

    return { data, total };
  }
}
