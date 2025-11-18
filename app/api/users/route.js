import { NextResponse } from "next/server";
import { supabase } from "@/supabase";
export async function GET(req, res) {
    const { data: Users, error } = await supabase
        .from('Users')
        .select('*')
    return NextResponse.json(Users);
}