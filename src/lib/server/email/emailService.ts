import { env } from '$env/dynamic/private';
import { sendViaSequenzy, type SequenzySendOptions } from './sequenzy';

type SendOptions = SequenzySendOptions;

export class EmailService {
	private static async fetchWithErrorHandling(url: string, options: RequestInit) {
		try {
			const response = await fetch(url, options);
			if (!response.ok) {
				throw new Error(response.status + ' : ' + await response.text());
			}
			return { status: response.status };
		} catch (error) {
			console.error(error);
			return { status: 500, error };
		}
	}

	static async send(options: SendOptions) {
		if (env.EMAIL_PROVIDER === 'sequenzy' && env.SEQUENZY_API_KEY) {
			try {
				return await sendViaSequenzy(env.SEQUENZY_API_KEY, {
					...options,
					from: options.from || env.EMAIL_FROM
				});
			} catch (error) {
				console.error(error);
				return { status: 500, error };
			}
		}

		const response = await this.fetchWithErrorHandling(env.PLUNK_URL + '/api/v1/send', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${env.PLUNK_SECRET_KEY}`
			},
			body: JSON.stringify({ ...options })
		});
		return response;
	}

	static async track(eventName: string, email: string, subscribed: boolean = false) {
		const response = await this.fetchWithErrorHandling(env.PLUNK_URL + '/api/v1/track', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${env.PLUNK_SECRET_KEY}`
			},
			body: JSON.stringify({
				"event": eventName,
				"email": email,
				"subscribed": subscribed
			})
		});
		return response;
	}
}
