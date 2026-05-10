export async function click(x: number, y: number) {
    const res = await fetch('http://localhost:4000/click', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ x, y })
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data?.message ?? 'Click request failed');
    }
}

export async function getUserClicks() {
    const res = await fetch('http://localhost:4000/userClicks', {
        method: 'GET',
        credentials: 'include'
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data?.message ?? 'Get user clicks request failed');
    }

    return data;
}