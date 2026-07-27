import { VercelRequest, VercelResponse } from "@vercel/node";
import signupHandler from "./api/auth/signup.js";

async function runTest() {
  console.log("Testing signup handler...");
  
  const req = {
    method: "POST",
    body: {
      email: "test@example.com",
      password: "password123",
      full_name: "Test User"
    }
  } as unknown as VercelRequest;

  const res = {
    status: function(code: number) {
      this.statusCode = code;
      return this;
    },
    json: function(data: any) {
      console.log("Response status:", this.statusCode);
      console.log("Response JSON:", data);
      return this;
    }
  } as unknown as VercelResponse;

  try {
    await signupHandler(req, res);
  } catch (e) {
    console.error("Handler crashed:", e);
  }
}

runTest();
