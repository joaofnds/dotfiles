{
  description = "Example nix-darwin system flake";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    nix-darwin.url = "github:nix-darwin/nix-darwin/master";
    nix-darwin.inputs.nixpkgs.follows = "nixpkgs";
    nix-homebrew.url = "github:zhaofengli/nix-homebrew";
  };

  outputs =
    inputs@{
      self,
      nix-darwin,
      nixpkgs,
      nix-homebrew,
    }:
    let
      configuration =
        { pkgs, ... }:
        {
          nix.enable = false;
          nix.settings.experimental-features = "nix-command flakes";
          programs.zsh.enable = true;
          programs.zsh.enableGlobalCompInit = false;
          security.pam.services.sudo_local.touchIdAuth = true;
          security.pam.services.sudo_local.reattach = true;
          system.configurationRevision = self.rev or self.dirtyRev or null;
          system.stateVersion = 6;
          nixpkgs.hostPlatform = "aarch64-darwin";
        };
      common = [
        configuration
        ./system-defaults.nix
        ./packages.nix
        ./homebrew.nix
        nix-homebrew.darwinModules.nix-homebrew
        (
          { config, ... }:
          {
            nix-homebrew = {
              enable = true;
              autoMigrate = true;
              enableRosetta = false;
              user = config.system.primaryUser;
            };
          }
        )
      ];
    in
    {
      darwinConfigurations."joaofnds-m5p" = nix-darwin.lib.darwinSystem {
        modules = common ++ [
          ./bloat.nix
          ./hosts/joaofnds-m5p.nix
        ];
      };
      darwinConfigurations."joaofnds-delta" = nix-darwin.lib.darwinSystem {
        modules = common ++ [
          ./hosts/joaofnds-delta.nix
        ];
      };
      darwinConfigurations."joaofnds-uscca" = nix-darwin.lib.darwinSystem {
        modules = common ++ [
          ./hosts/joaofnds-uscca.nix
        ];
      };
    };
}
