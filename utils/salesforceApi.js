// Thin wrapper over the Salesforce REST API using Playwright's APIRequestContext.
// Used for: (1) API tests, (2) seeding test data, (3) verifying the backend after UI actions.
const { request } = require('@playwright/test');
const { getEnv } = require('../config/environments');

class SalesforceApi {
  constructor(ctx) {
    this.ctx = ctx;
    this.version = getEnv().apiVersion;
  }

  static async create(session, { token = session.accessToken, withAuth = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (withAuth) headers.Authorization = `Bearer ${token}`;
    const ctx = await request.newContext({ baseURL: session.instanceUrl, extraHTTPHeaders: headers });
    return new SalesforceApi(ctx);
  }

  p(suffix) {
    return `/services/data/${this.version}${suffix}`;
  }

  createRecord(sobject, data) {
    return this.ctx.post(this.p(`/sobjects/${sobject}`), { data });
  }

  getRecord(sobject, id, fields = []) {
    const params = fields.length ? { fields: fields.join(',') } : undefined;
    return this.ctx.get(this.p(`/sobjects/${sobject}/${id}`), { params });
  }

  updateRecord(sobject, id, data) {
    return this.ctx.patch(this.p(`/sobjects/${sobject}/${id}`), { data });
  }

  deleteRecord(sobject, id) {
    return this.ctx.delete(this.p(`/sobjects/${sobject}/${id}`));
  }

  // 201 when the record is created, 204 when an existing one is updated
  upsertByExternalId(sobject, field, value, data) {
    return this.ctx.patch(this.p(`/sobjects/${sobject}/${field}/${encodeURIComponent(value)}`), { data });
  }

  query(soql) {
    return this.ctx.get(this.p('/query'), { params: { q: soql } });
  }

  // Seeding helper: returns the new Id or throws with Salesforce's own error message.
  async createOrFail(sobject, data) {
    const res = await this.createRecord(sobject, data);
    const body = await res.json();
    if (res.status() !== 201) {
      throw new Error(`Seeding ${sobject} failed (${res.status()}): ${JSON.stringify(body)}`);
    }
    return body.id;
  }

  dispose() {
    return this.ctx.dispose();
  }
}

module.exports = { SalesforceApi };
