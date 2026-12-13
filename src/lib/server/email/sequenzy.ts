const SEQUENZY_SEND_URL = 'https://api.sequenzy.com/api/v1/transactional/send';

export type SequenzySendOptions = {
	to: string;
	subject: string;
	body: string;
	from?: string;
	reply?: string;
};

export async function sendViaSequenzy(apiKey: string, options: SequenzySendOptions) {
	const response = await fetch(SEQUENZY_SEND_URL, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			to: options.to,
			subject: options.subject,
			body: options.body,
			...(options.from ? { from: options.from } : {}),
			...(options.reply ? { replyTo: options.reply } : {})
		})
	});

	const data = (await response.json().catch(() => null)) as {
		success?: boolean;
		error?: string;
	} | null;

	if (!response.ok || data?.success === false) {
		const detail = data?.error || response.statusText || 'Unknown error';
		throw new Error(`${response.status} : ${detail}`);
	}

	return { status: response.status };
}
