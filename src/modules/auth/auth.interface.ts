

export interface IUser {
    user_name: string
    email : string 
    password: string
    profile_image?: string
    profile?: IProfile
}

export interface IProfile {
    phone? : string
    address? : string
    city? : string
    state? : string
    country? : string
    postal_code? : string
}

export interface ILogin {
    email: string
    password: string
}