import axios, { AxiosResponse } from "axios";
import { serverApi } from "../lib/config";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberUpdateInput,
} from "../lib/types/member";

interface SignupResponse {
  member: Member;
}

interface LoginResponse {
  member: Member;
}

// MemberService.file - (DATA FETCH) Backend'dan "member data"ni olish uchun ishlatiladi
class MemberService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getTopUsers(): Promise<Member[]> {
    try {
      const url = this.path + "/member/top-users"; // "request" jo'natiladigan "URL manzili"
      const result = await axios.get(url); //axios — FRONTENDdan BACKENDga HTTP so‘rov yuborish va javobni olish uchun
      console.log("getTopUsers:", result);

      return result.data; // result = "URL" | result.data = "URL.data"(url'dan kelayotkan info)
    } catch (err) {
      console.log("ERROR, getTopUsers:", err);
      throw err;
    }
  }

  public async getRestaurant(): Promise<Member> {
    try {
      const url = this.path + "/member/restaurant";
      const result = await axios.get(url);
      console.log("getRestaurant:", result);

      const restaurant: Member = result.data;
      return restaurant;

      return result.data;
    } catch (err) {
      console.log("ERROR, getRestaurant:", err);
      throw err;
    }
  }

  public async signup(input: MemberInput): Promise<Member> {
    const url = this.path + "/member/signup";
    const result = await axios.post<SignupResponse>(url, input, {
      withCredentials: true,
    });
    const member = result.data.member;
    localStorage.setItem("memberData", JSON.stringify(member));

    return member;
  }

  public async login(input: LoginInput): Promise<Member> {
    const url = this.path + "/member/login";
    const result = await axios.post<LoginResponse>(url, input, {
      withCredentials: true,
    });

    const member = { ...result.data.member };
    delete member.memberPassword;
    localStorage.setItem("memberData", JSON.stringify(member));

    return member;
  }

  public async logout(): Promise<void> {
    const url = this.path + "/member/logout";
    await axios.post<void>(url, {}, { withCredentials: true });
    localStorage.removeItem("memberData");
  }

  public async updateMember(input: MemberUpdateInput): Promise<Member> {
    try {
      const profileData = {
        memberNick: input.memberNick || "",
        memberPhone: input.memberPhone || "",
        memberAddress: input.memberAddress || "",
        memberDesc: input.memberDesc ?? "",
      };
      const selectedImage: unknown = input.memberImage;
      let result: AxiosResponse<Member>;
      if (typeof Blob !== "undefined" && selectedImage instanceof Blob) {
        const formData = new FormData();
        Object.entries(profileData).forEach(([key, value]) => {
          formData.append(key, value);
        });
        formData.append("memberImage", selectedImage);
        result = await axios.post(`${serverApi}/member/update`, formData, {
          withCredentials: true,
        });
      } else {
        result = await axios.post(`${serverApi}/member/update`, profileData, {
          withCredentials: true,
        });
      }
      console.log("memberUpdateInput", result);

      const member: Member = result.data;
      localStorage.setItem("memberData", JSON.stringify(member));
      return member;
    } catch (err) {
      console.log("ERROR, memberUpdateInput:", err);
      throw err;
    }
  }
}

export default MemberService;
