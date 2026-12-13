import { Avatar, Box } from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import Button from "@mui/material/Button";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberUpdateInput } from "../../lib/types/member";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { T } from "../../lib/types/common";
import { Messages } from "../../lib/config";
import MemberService from "../../services/MemberService";
import { getMemberImageUrl } from "../../lib/utils/memberImage";
import {
  sweetErrorHandling,
  sweetTopSmallSuccessAlert,
} from "../../lib/sweetAlert";

interface SettingsProps {
  profileImagePreview: string;
  setProfileImagePreview: (image: string) => void;
}

export function Settings({
  profileImagePreview,
  setProfileImagePreview,
}: SettingsProps) {
  const { authMember, setAuthMember } = useGlobals();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewObjectUrl = useRef<string | null>(null);

  const [memberUpdateInput, setMemberUpdateInput] = useState<MemberUpdateInput>(
    {
      memberNick: authMember?.memberNick,
      memberPhone: authMember?.memberPhone,
      memberImage: authMember?.memberImage,
      memberAddress: authMember?.memberAddress,
      memberDesc: authMember?.memberDesc,
    },
  );

  /** HANDLERS */

  const updateImagePreview = (image: string) => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
    }
    previewObjectUrl.current = image.startsWith("blob:") ? image : null;
    setProfileImagePreview(image);
  };

  useEffect(
    () => () => {
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current);
      }
    },
    [],
  );

  const memberNickHandler = (e: T) => {
    memberUpdateInput.memberNick = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };

  const memberPhoneHandler = (e: T) => {
    memberUpdateInput.memberPhone = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };

  const memberAddressHandler = (e: T) => {
    memberUpdateInput.memberAddress = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };

  const memberDescriptionHandler = (e: T) => {
    memberUpdateInput.memberDesc = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };

  const handleSubmitButton = async () => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      if (
        memberUpdateInput.memberNick === "" ||
        memberUpdateInput.memberPhone === "" ||
        memberUpdateInput.memberAddress === ""
      ) {
        throw new Error(Messages.error3);
      }

      const member = new MemberService();

      const result = await member.updateMember(memberUpdateInput);
      setAuthMember(result);
      setMemberUpdateInput((current) => ({
        ...current,
        memberImage: result.memberImage,
      }));
      updateImagePreview(getMemberImageUrl(result.memberImage) || "");
      if (imageInputRef.current) imageInputRef.current.value = "";
      await sweetTopSmallSuccessAlert("Updated successfully", 1000);
    } catch (err) {
      console.log(err);
      updateImagePreview(getMemberImageUrl(authMember?.memberImage) || "");
      setMemberUpdateInput((current) => ({
        ...current,
        memberImage: authMember?.memberImage,
      }));
      if (imageInputRef.current) imageInputRef.current.value = "";
      sweetErrorHandling(
        err,
        "We couldn't update your profile. Please check your connection and try again.",
      ).then();
    }
  };

  const handleImageViewer = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    const fileType = file.type;
    const validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];

    if (!validateImageTypes.includes(fileType)) {
      sweetErrorHandling(Messages.error4).then();
      e.currentTarget.value = "";
    } else {
      setMemberUpdateInput((current) => ({ ...current, memberImage: file }));
      updateImagePreview(URL.createObjectURL(file));
    }
  };
  return (
    <Box className={"settings"}>
      <Box className={"member-media-frame"}>
        <Avatar
          src={profileImagePreview || undefined}
          className={"mb-image"}
          alt="Profile preview"
        >
          {authMember?.memberNick?.slice(0, 1).toUpperCase() || "A"}
        </Avatar>
        <div className={"media-change-box"}>
          <span>Upload image</span>
          <p>JPG, JPEG, PNG formats only!</p>
          <div className={"up-del-box"}>
            <Button component="label">
              <CloudDownloadIcon />
              <input
                ref={imageInputRef}
                type="file"
                hidden
                accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                onChange={handleImageViewer}
              />
            </Button>
          </div>
        </div>
      </Box>
      <Box className={"input-frame"}>
        <div className={"long-input"}>
          <label className={"spec-label"}>Username</label>
          <input
            className={"spec-input mb-nick"}
            type="text"
            placeholder={authMember?.memberNick}
            value={memberUpdateInput.memberNick}
            name="memberNick"
            onChange={memberNickHandler}
          />
        </div>
      </Box>
      <Box className={"input-frame"}>
        <div className={"short-input"}>
          <label className={"spec-label"}>Phone</label>
          <input
            className={"spec-input mb-phone"}
            type="text"
            placeholder={authMember?.memberPhone}
            value={memberUpdateInput.memberPhone}
            name="memberPhone"
            onChange={memberPhoneHandler}
          />
        </div>
        <div className={"short-input"}>
          <label className={"spec-label"}>Address</label>
          <input
            className={"spec-input  mb-address"}
            type="text"
            placeholder={
              authMember?.memberAddress
                ? authMember?.memberAddress
                : "no address"
            }
            value={memberUpdateInput.memberAddress}
            name="memberAddress"
            onChange={memberAddressHandler}
          />
        </div>
      </Box>
      <Box className={"input-frame"}>
        <div className={"long-input"}>
          <label className={"spec-label"}>Description</label>
          <textarea
            className={"spec-textarea mb-description"}
            placeholder={
              authMember?.memberDesc ? authMember?.memberDesc : "no description"
            }
            value={memberUpdateInput.memberDesc}
            name="memberDesc"
            onChange={memberDescriptionHandler}
          />
        </div>
      </Box>
      <Box className={"save-box"}>
        <Button onClick={handleSubmitButton} variant={"contained"}>
          Save
        </Button>
      </Box>
    </Box>
  );
}
