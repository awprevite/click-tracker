export async function getUser() {
    const res = await fetch('http://localhost:4000/authenticate', {
        method: 'GET',
        credentials: 'include'
    });

    const data = await res.json();
    console.log('GET /user', res.status, data);
    return data;
}

export async function register(username: string, password: string) {
    const res = await fetch('http://localhost:4000/register', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data?.message ?? 'Register request failed');
    }

    console.log(data);
    return data;
}

export async function login(username: string, password: string) {
    const res = await fetch('http://localhost:4000/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
        'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      throw new Error(data?.message ?? 'Login request failed');
    }

    console.log(data);
    return data;
}

export async function logout() {
    const res = await fetch('http://localhost:4000/logout', {
        method: 'POST',
        credentials: 'include'
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data?.message ?? 'Logout request failed');
    }

    console.log(data);
    return data;
}
