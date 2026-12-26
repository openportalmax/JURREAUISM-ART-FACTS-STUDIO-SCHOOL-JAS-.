// An account-scoped view of existing records. It does not establish department authority.
export function institutionalOverview({ workspace, school, workforce }, owner) {
  return workspace.kernel.transaction(() => {
    const items = kind => workspace.list(owner, kind);
    const counts = Object.fromEntries([
      'artwork', 'research', 'publication', 'exhibition', 'archive',
      'rights-evidence', 'recovery', 'org-source', 'qualification-draft'
    ].map(kind => [kind, items(kind).length]));

    const requests = workspace.db.prepare(`
      SELECT count(*) AS registered,
        coalesce(sum(NOT EXISTS (
          SELECT 1 FROM events e WHERE e.request_id = r.id AND e.kind = 'decision.proposed'
        )), 0) AS awaitingDecision
      FROM requests r JOIN request_workspaces w ON w.request_id = r.id
      WHERE w.workspace_id = ?`).get(owner);
    const { proposals } = workspace.db.prepare(`
      SELECT count(*) AS proposals FROM work_packages p
      JOIN request_workspaces w ON w.request_id = p.request_id WHERE w.workspace_id = ?`).get(owner);
    const assignments = school.visibleAssignments(owner);
    const schoolCounts = { assigned: 0, submitted: 0, graded: 0 };
    for (const assignment of assignments) schoolCounts[assignment.status] += 1;

    const orgKeys = new Set(items('org-source').map(source => source.recordKey));
    const rehearsal = workforce ? workforce.list(owner) : null;
    const rehearsalCounts = {};
    if (rehearsal) {
      for (const assignment of rehearsal.assignments) {
        rehearsalCounts[assignment.state] = (rehearsalCounts[assignment.state] ?? 0) + 1;
      }
    }

    return {
      scope: 'account',
      generatedAt: new Date().toISOString(),
      generation: {
        artworks: counts.artwork, research: counts.research, publicationDrafts: counts.publication,
        exhibitionDrafts: counts.exhibition
      },
      operation: {
        requests: requests.registered, awaitingDecision: requests.awaitingDecision,
        heldProposals: proposals, school: schoolCounts,
        rehearsal: rehearsal ? { enabled: true, shown: rehearsal.assignments.length,
          limit: 100, states: rehearsalCounts } : { enabled: false }
      },
      infrastructure: {
        archiveEntries: counts.archive, rightsReports: counts['rights-evidence'],
        recoveryRecords: counts.recovery, orgSourceSubmissions: counts['org-source'],
        orgRecordsWithSubmissions: orgKeys.size, qualificationDrafts: counts['qualification-draft']
      }
    };
  });
}
