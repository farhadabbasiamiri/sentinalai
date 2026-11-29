const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const dashboard = 'http://127.0.0.1:5173';
const apiBase = 'http://127.0.0.1:8000/api';
const agentId = 'SA-1002';
const output = path.resolve(__dirname, '../docs/screenshots');

async function captureDemo() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const api = async (route, options) => {
      const response = await page.request.fetch(apiBase + route, options);
      assert.ok(response.ok(), `${route}: HTTP ${response.status()}`);
      return response.json();
    };
    const navigate = async (name) => {
      await page.locator('.sidebar').getByRole('button', { name, exact: true }).click();
      await page.getByRole('heading', { name, exact: true }).waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
    };
    const snapshot = (name) => page.screenshot({
      path: path.join(output, `${name}.png`),
      animations: 'disabled',
    });

    const ready = await api('/ready');
    const summary = await api('/summary');
    const original = await api(`/agents/${agentId}`);
    assert.deepEqual([ready.agents, ready.logs], [36, 500]);
    assert.ok(original.scopes.includes('*'), 'Start the API with a fresh synthetic database.');
    assert.equal((await api('/approvals')).items.length, 0, 'Use a fresh database with an empty approval queue.');
    await fs.mkdir(output, { recursive: true });

    await page.goto(dashboard);
    await page.getByText('Registered agents', { exact: true }).waitFor();
    await page.locator('.recharts-pie-sector path').nth(Object.keys(summary.findings_by_category).length - 1).waitFor();
    // Recharts draws sectors with JavaScript animations outside Playwright's CSS animation controls.
    await page.waitForTimeout(1600);
    await snapshot('overview');

    await navigate('Agent registry');
    await page.getByRole('textbox', { name: 'Filter by owner' }).fill(original.owner);
    await page.getByRole('combobox', { name: 'Filter risk' }).selectOption(original.risk_level);
    await page.getByRole('combobox', { name: 'Filter sensitivity' }).selectOption(original.sensitivity);
    await page.getByRole('textbox', { name: 'Filter by assigned tool' }).fill(original.tools[0]);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const agent = page.getByRole('button', { name: new RegExp(agentId) });
    await agent.waitFor();
    await page.getByText('1 agent in this view', { exact: true }).waitFor();
    await navigate('Overview');
    await Promise.all([
      page.waitForResponse((response) => response.url().startsWith(apiBase + '/agents?')),
      page.getByRole('button', { name: 'Refresh dashboard', exact: true }).click(),
    ]);
    await navigate('Agent registry');
    await agent.waitFor();
    await page.getByText('1 agent in this view', { exact: true }).waitFor();
    await snapshot('agent-registry');

    await agent.click();
    await page.getByText('Wildcard or broad API scope', { exact: true }).waitFor();
    await snapshot('agent-details');

    await navigate('Agent registry');
    const [reviewResponse] = await Promise.all([
      page.waitForResponse((response) => response.url() === apiBase + '/reviews'),
      page.getByRole('button', { name: 'Run review', exact: true }).click(),
    ]);
    const review = await reviewResponse.json();
    assert.equal(review.mode, 'deterministic_fallback');
    assert.equal(review.risk_score, 32);
    assert.deepEqual(review.tool_calls.map((call) => call.tool), [
      'get_agent_profile', 'evaluate_agent_permissions', 'search_governance_policies',
    ]);
    assert.ok(review.findings.some((finding) => finding.rule_id === 'GOV-002' && finding.evidence.includes('Scope: *')));
    assert.ok(review.policy_references.some((reference) =>
      reference.section === 'Least Privilege' && reference.excerpt.includes('GOV-002')));
    const reviewHeading = page.getByRole('heading', { name: 'Structured governance report' });
    await reviewHeading.waitFor();
    await page.getByText('get_agent_profile', { exact: true }).click();
    await reviewHeading.evaluate((node) => window.scrollTo(0, window.scrollY + node.getBoundingClientRect().top - 85));
    await snapshot('agent-review');
    const policyHeading = page.getByRole('heading', { name: 'Policy evidence' });
    await policyHeading.evaluate((node) => window.scrollTo(0, window.scrollY + node.getBoundingClientRect().top - 85));
    await page.getByRole('heading', { name: 'Least Privilege', exact: true }).waitFor();
    await snapshot('policy-evidence');

    await navigate('Governance findings');
    await page.getByText('Wildcard or broad API scope', { exact: true }).first().waitFor();
    await snapshot('governance-findings');

    await navigate('Agent registry');
    await agent.click();
    await page.getByRole('button', { name: 'Propose remediation' }).click();
    const approve = page.getByRole('button', { name: 'Approve proposal' });
    await approve.waitFor();
    await page.evaluate(() => window.scrollTo(0, 0));
    const [proposal] = (await api('/approvals')).items;
    assert.equal(proposal.status, 'pending');
    assert.deepEqual(proposal.proposed_change, { scope: '*' });
    await snapshot('approval-pending');

    const confirm = page.getByRole('button', { name: 'Confirm & apply simulation' });
    await approve.click();
    await confirm.waitFor();
    await page.getByRole('heading', { name: 'Approval queue', exact: true }).waitFor();
    assert.equal((await api('/approvals')).items[0].status, 'approved');
    assert.ok((await api(`/agents/${agentId}`)).scopes.includes('*'));
    await snapshot('approval-confirm');

    page.once('dialog', (dialog) => dialog.dismiss());
    await confirm.click();
    assert.ok((await api(`/agents/${agentId}`)).scopes.includes('*'));
    page.once('dialog', (dialog) => dialog.accept());
    await confirm.click();
    await page.getByText('Applied in simulation', { exact: true }).waitFor();
    const updated = await api(`/agents/${agentId}`);
    assert.ok(!updated.scopes.includes('*'));
    assert.ok(updated.risk_score < original.risk_score);
    const audit = await api('/audit?action=simulated_change_applied');
    assert.ok(audit.items.some((entry) => entry.object_id === proposal.approval_id));
    await snapshot('approval-applied');

    await navigate('Reports & evaluation');
    await page.getByText('Evaluation results', { exact: true }).waitFor();
    await page.getByText('test cases passed', { exact: true }).waitFor();
    await snapshot('reports-evaluation');

    await navigate('Cyber logs');
    await page.getByText('Total telemetry logs', { exact: true }).waitFor();
    await snapshot('cyber-logs');
    console.log(`Verified registry, policy evidence, and approval workflow; saved screenshots to ${output}`);
  } finally {
    await browser.close();
  }
}

captureDemo().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
