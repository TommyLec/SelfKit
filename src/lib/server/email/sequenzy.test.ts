import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { sendViaSequenzy } from './sequenzy';

describe('sendViaSequenzy', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
	});

	it('posts transactional payload to Sequenzy API', async () => {
		let url = '';
		let init: RequestInit | undefined;
		globalThis.fetch = (async (input: string | URL | Request, opts?: RequestInit) => {
			url = String(input);
			init = opts;
			return new Response(JSON.stringify({ success: true, emailSendId: 'send_11' }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}) as typeof fetch;

		const res = await sendViaSequenzy('seq_live_test', {
			to: 'user@example.com',
			subject: 'Verify',
			body: '<p>Code 1234</p>',
			from: 'noreply@example.com',
			reply: 'support@example.com'
		});

		assert.equal(url, 'https://api.sequenzy.com/api/v1/transactional/send');
		assert.equal(res.status, 200);
		assert.deepEqual(JSON.parse(String(init?.body)), {
			to: 'user@example.com',
			subject: 'Verify',
			body: '<p>Code 1234</p>',
			from: 'noreply@example.com',
			replyTo: 'support@example.com'
		});
	});

	it('throws on API error without leaking key', async () => {
		globalThis.fetch = (async () =>
			new Response(JSON.stringify({ success: false, error: 'Invalid key' }), {
				status: 401,
				headers: { 'Content-Type': 'application/json' }
			})) as typeof fetch;

		await assert.rejects(
			() =>
				sendViaSequenzy('seq_live_secret_value', {
					to: 'user@example.com',
					subject: 'Verify',
					body: '<p>Hi</p>'
				}),
			(err: Error) => {
				assert.match(err.message, /401/);
				assert.ok(!err.message.includes('seq_live_secret_value'));
				return true;
			}
		);
	});
});
